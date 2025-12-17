import React, { useEffect, useMemo, useRef, useState } from "react";

const departments = [
  { code: "BCOM", name: "Bachelor of Commerce" },
  { code: "BBA", name: "Bachelor of Business Administration" },
  { code: "BCA", name: "Bachelor of Computer Applications" },
  { code: "BSC.CS", name: "Bachelor of Computer Science" },
];

const years = ["1", "2", "3"];
const examSessions = ["FN", "AN"];
const semesterOptions = ["Odd", "Even"];

const formatYearLabel = (value) =>
  value === "1" ? "I Year" : value === "2" ? "II Year" : "III Year";

const formatSessionLabel = (session) =>
  session === "FN" ? "Forenoon · FN" : "Afternoon · AN";

const defaultHalls = [
  "G1",
  "G2",
  "G4",
  "G5",
  "G6",
  "G7",
  "G8",
  "F1",
  "F2",
  "SHC",
  "LIB",
  "CSLAB",
];

const deptAbbreviationMap = {
  BCOM: "COM",
  BBA: "BA",
  BCA: "CA",
  "BSC.CS": "CS",
};

const deptFullNameMap = {
  BCOM: "BCom",
  BBA: "BBA",
  BCA: "BCA",
  "BSC.CS": "Computer Science",
};

const getDeptAbbr = (deptCode) =>
  deptAbbreviationMap[deptCode] || (deptCode ? deptCode.slice(0, 3).toUpperCase() : "GEN");

const getDeptFullName = (deptCode) => deptFullNameMap[deptCode] || deptCode || "General";

const splitDeptKey = (deptYearKey) => {
  if (!deptYearKey) return { deptCode: "", year: "" };
  const [deptCode, year = ""] = deptYearKey.split("_");
  return { deptCode, year };
};

const buildSeatLabel = (deptCode, year, seatNum) => {
  switch (deptCode) {
    case "BCOM":
      return `COM-${year}-BCOM-${seatNum}`;
    case "BCA":
      return `CA${year}-BCA-${seatNum}`;
    case "BSC.CS":
      return `CS${year}-CS-${seatNum}`;
    case "BBA":
      return `BA${year}-BBA-${seatNum}`;
    default:
      return `${getDeptAbbr(deptCode)}-${year}-${seatNum}`;
  }
};

const buildStudentCountState = () => {
  try {
    const saved = localStorage.getItem("hallStudentCounts");
    const parsed = saved ? JSON.parse(saved) : {};
    const counts = {};
    Object.entries(parsed).forEach(([key, rawValue]) => {
      const valueObject =
        rawValue && typeof rawValue === "object"
          ? {
            value: Number(rawValue.value) || 0,
            locked: Boolean(rawValue.locked),
            lockedAt: rawValue.lockedAt || null,
          }
          : {
            value: Number(rawValue) || 0,
            locked: false,
            lockedAt: null,
          };

      if (key.endsWith("_Odd") || key.endsWith("_Even")) {
        counts[key] = valueObject;
      } else {
        semesterOptions.forEach((sem) => {
          counts[`${key}_${sem}`] = { ...valueObject, locked: false };
        });
      }
    });

    const pending = {};
    Object.entries(counts).forEach(([key, entry]) => {
      if (!entry.locked) {
        pending[key] = entry.value ? String(entry.value) : "";
      }
    });

    return { counts, pending };
  } catch {
    return { counts: {}, pending: {} };
  }
};

const buildHallBenchState = () => {
  try {
    const saved = localStorage.getItem("hallBenchCounts");
    const parsed = saved ? JSON.parse(saved) : {};
    const benches = {};
    Object.entries(parsed).forEach(([hall, rawValue]) => {
      if (typeof rawValue === "object") {
        benches[hall] = {
          value: Number(rawValue.value) || 0,
          locked: Boolean(rawValue.locked),
          lockedAt: rawValue.lockedAt || null,
        };
      } else {
        benches[hall] = { value: Number(rawValue) || 0, locked: false, lockedAt: null };
      }
    });

    const pending = {};
    Object.entries(benches).forEach(([hall, entry]) => {
      if (!entry.locked) {
        pending[hall] = entry.value ? String(entry.value) : "";
      }
    });

    return { benches, pending };
  } catch {
    return { benches: {}, pending: {} };
  }
};

const HallAllocation = () => {
  const initialStudentState = useMemo(() => buildStudentCountState(), []);
  const initialHallBenchState = useMemo(() => buildHallBenchState(), []);
  const [timetableStatuses, setTimetableStatuses] = useState({});
  const [timetableData, setTimetableData] = useState({});
  const [studentCounts, setStudentCounts] = useState(initialStudentState.counts);
  const [pendingCounts, setPendingCounts] = useState(initialStudentState.pending);
  const [hallBenchCounts, setHallBenchCounts] = useState(initialHallBenchState.benches);
  const [pendingHallBenchCounts, setPendingHallBenchCounts] = useState(
    initialHallBenchState.pending
  );
  const [hallCapacity, setHallCapacity] = useState(20);
  const [hallPool, setHallPool] = useState(defaultHalls.join(", "));
  const [allocations, setAllocations] = useState({});
  const [allocating, setAllocating] = useState(false);
  const [animatedSeats, setAnimatedSeats] = useState(new Set());
  const [hallPlanSessions, setHallPlanSessions] = useState([]);
  const autoAllocationSignatureRef = useRef("");

  const departmentYearKeys = useMemo(
    () =>
      departments.flatMap((dept) =>
        years.map((year) => ({
          key: `${dept.code}_${year}`,
          dept,
          year,
        }))
      ),
    []
  );

  useEffect(() => {
    try {
      const statusData = localStorage.getItem("timetableStatuses");
      const timetableJson = localStorage.getItem("timetableData");
      setTimetableStatuses(statusData ? JSON.parse(statusData) : {});
      setTimetableData(timetableJson ? JSON.parse(timetableJson) : {});
    } catch (error) {
      console.error("Failed to read timetable info", error);
    }
  }, []);

  useEffect(() => {
    const loadHallPlans = () => {
      try {
        const stored = localStorage.getItem("hallAllocations");
        setHallPlanSessions(stored ? JSON.parse(stored) : []);
      } catch (error) {
        console.error("Failed to parse hallAllocations", error);
        setHallPlanSessions([]);
      }
    };
    loadHallPlans();
    const handleUpdate = () => loadHallPlans();
    window.addEventListener("hallAllocationsUpdated", handleUpdate);
    return () => window.removeEventListener("hallAllocationsUpdated", handleUpdate);
  }, []);

  useEffect(() => {
    localStorage.setItem("hallStudentCounts", JSON.stringify(studentCounts));
  }, [studentCounts]);

  useEffect(() => {
    localStorage.setItem("hallBenchCounts", JSON.stringify(hallBenchCounts));
  }, [hallBenchCounts]);

  const availableHalls = useMemo(
    () =>
      hallPool
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean),
    [hallPool]
  );

  const hallConfigs = useMemo(() => {
    if (!availableHalls.length) return [];
    return availableHalls.map((name) => {
      const entry = hallBenchCounts[name];
      return {
        name,
        capacity: entry?.value || hallCapacity,
        locked: Boolean(entry?.locked),
      };
    });
  }, [availableHalls, hallBenchCounts, hallCapacity]);

  const sortedHallConfigs = useMemo(() => {
    if (!hallConfigs.length) return [];
    const lowPriorityHalls = ["CSLAB", "LIB"];
    return [...hallConfigs].sort((a, b) => {
      const aIsLowPriority = lowPriorityHalls.includes(a.name.toUpperCase());
      const bIsLowPriority = lowPriorityHalls.includes(b.name.toUpperCase());
      // Low priority halls (CSLAB, LIB) go to the end
      if (aIsLowPriority && !bIsLowPriority) return 1;
      if (!aIsLowPriority && bIsLowPriority) return -1;
      // Among same priority, sort by capacity (largest first)
      return (b.capacity || hallCapacity) - (a.capacity || hallCapacity);
    });
  }, [hallConfigs, hallCapacity]);

  // Get status for a department-year combination (checking both Odd and Even semesters)
  const getStatus = (key) => {
    // Key format is "DEPT_YEAR" (e.g., "BCOM_1")
    // But timetable statuses are stored as "DEPT_YEAR_SEMESTER" (e.g., "BCOM_1_Odd", "BCOM_1_Even")
    const oddKey = `${key}_Odd`;
    const evenKey = `${key}_Even`;
    const oddStatus = timetableStatuses[oddKey]?.status || "not_started";
    const evenStatus = timetableStatuses[evenKey]?.status || "not_started";

    // If both are completed, return completed
    if (oddStatus === "completed" && evenStatus === "completed") {
      return "completed";
    }
    // If at least one is completed, return completed (for hall allocation purposes)
    if (oddStatus === "completed" || evenStatus === "completed") {
      return "completed";
    }
    // If at least one is in_process, return in_process
    if (oddStatus === "in_process" || evenStatus === "in_process") {
      return "in_process";
    }
    // Otherwise, not_started
    return "not_started";
  };

  const completedDepartmentKeys = useMemo(
    () =>
      departmentYearKeys
        .map(({ key }) => key)
        .filter((key) => getStatus(key) === "completed"),
    [departmentYearKeys, timetableStatuses]
  );

  const getSemesterCountKey = (deptYearKey, semester) => `${deptYearKey}_${semester}`;
  const getSemesterCountValue = (deptYearKey, semester) =>
    studentCounts[getSemesterCountKey(deptYearKey, semester)]?.value || 0;
  const isSemesterLocked = (deptYearKey, semester) =>
    Boolean(studentCounts[getSemesterCountKey(deptYearKey, semester)]?.locked);
  const getTotalStudentsForKey = (deptYearKey) =>
    semesterOptions.reduce(
      (sum, sem) => sum + (studentCounts[getSemesterCountKey(deptYearKey, sem)]?.value || 0),
      0
    );

  const getHallConfigAt = (index) => {
    const configsToUse = sortedHallConfigs.length ? sortedHallConfigs : hallConfigs;
    if (!configsToUse.length) {
      return {
        name: `Hall-${index + 1}`,
        capacity: hallCapacity,
        locked: true,
      };
    }
    const baseIndex = index % configsToUse.length;
    const repeat = Math.floor(index / configsToUse.length);
    const config = configsToUse[baseIndex];
    return {
      name: repeat ? `${config.name}-${repeat + 1}` : config.name,
      capacity: config.capacity || hallCapacity,
      locked: config.locked,
    };
  };

  const getSemestersWithSchedules = (key) => {
    const semesters = [];
    if (timetableData[`${key}_Odd`]?.dates?.length) semesters.push("Odd");
    if (timetableData[`${key}_Even`]?.dates?.length) semesters.push("Even");
    return semesters;
  };

  const formatSlotDateLabel = (dateIso) => {
    const date = new Date(dateIso);
    if (Number.isNaN(date.getTime())) return dateIso;
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const validateHallLocks = () => {
    if (!availableHalls.length) {
      return "Add at least one hall in the hall pool before allocating.";
    }
    const unlockedHallConfigs = hallConfigs.filter((cfg) => !cfg.locked);
    if (unlockedHallConfigs.length) {
      return `Lock bench counts for all halls before allocating.\nPending halls: ${unlockedHallConfigs
        .map((h) => h.name)
        .join(", ")}`;
    }
    return null;
  };

  const validateStudentLocks = (keys) => {
    const issues = keys
      .map((key) => {
        const missingSemesters = getSemestersWithSchedules(key).filter(
          (sem) => !isSemesterLocked(key, sem)
        );
        if (missingSemesters.length) {
          return `${key}: ${missingSemesters.join(" & ")}`;
        }
        return null;
      })
      .filter(Boolean);
    if (issues.length) {
      return `Lock student counts before allocating:\n${issues.join("\n")}`;
    }
    return null;
  };

  const persistHallAllocationPayload = (payload) => {
    localStorage.setItem("hallAllocations", JSON.stringify(payload));
    window.dispatchEvent(new Event("hallAllocationsUpdated"));
  };

  const collectSessionsForKeys = (keys) => {
    const sessions = [];
    keys.forEach((key) => {
      semesterOptions.forEach((semester) => {
        if (!isSemesterLocked(key, semester)) return;
        const timetableKey = `${key}_${semester}`;
        const timetable = timetableData[timetableKey];
        if (!timetable?.dates?.length) return;
        const totalStudents = getSemesterCountValue(key, semester);
        if (!totalStudents) return;
        timetable.dates.forEach((dateIso, dateIndex) => {
          examSessions.forEach((slotSession) => {
            const paper = timetable.entries?.[dateIndex]?.[slotSession];
            if (!paper || !paper.trim()) return;
            const { deptCode, year } = splitDeptKey(key);
            sessions.push({
              slotKey: `${dateIso}_${slotSession}`,
              dateISO: dateIso,
              dateLabel: formatSlotDateLabel(dateIso),
              session: slotSession,
              semester,
              paper,
              deptKey: key,
              deptCode,
              year,
              totalStudents,
            });
          });
        });
      });
    });
    return sessions;
  };

  const allocateSlotHalls = (slot) => {
    const cohorts = slot.cohorts.map((cohort) => ({
      ...cohort,
      remaining: cohort.totalStudents,
    }));
    if (!hallConfigs.length) {
      throw new Error("Add halls and lock their bench counts before allocating.");
    }
    const hallPlans = [];
    let hallIndex = 0;

    const hasRemaining = () => cohorts.some((cohort) => cohort.remaining > 0);

    while (hasRemaining()) {
      const hallConfig = getHallConfigAt(hallIndex);
      hallIndex++;
      const hallCapacityForThisHall = Math.max(
        1,
        hallConfig.capacity || hallCapacity || 1
      );
      let seatsLeft = hallCapacityForThisHall;
      const seatAssignments = [];
      let lastDeptKey = null;

      while (seatsLeft > 0 && hasRemaining()) {
        const available = cohorts.filter((cohort) => cohort.remaining > 0);
        if (!available.length) break;
        const candidate =
          available.find((cohort) => cohort.deptKey !== lastDeptKey) || available[0];
        seatAssignments.push({
          deptKey: candidate.deptKey,
          deptCode: candidate.deptCode,
          year: candidate.year,
          semester: candidate.semester,
          paper: candidate.paper,
        });
        candidate.remaining -= 1;
        seatsLeft -= 1;
        lastDeptKey = candidate.deptKey;
      }

      if (seatAssignments.length) {
        hallPlans.push({
          hallName: hallConfig.name,
          capacity: hallCapacityForThisHall,
          seatAssignments,
        });
      }

      if (hallPlans.length > 2000) break;
    }

    const remaining = cohorts.filter((cohort) => cohort.remaining > 0);
    if (remaining.length) {
      const shortage = remaining
        .map(
          (cohort) =>
            `${cohort.deptCode} ${formatYearLabel(cohort.year)} needs ${cohort.remaining} more seat(s)`
        )
        .join(", ");
      throw new Error(
        `Not enough halls to seat all students for ${slot.dateLabel} ${slot.session}. ${shortage}.`
      );
    }

    const perDept = {};
    hallPlans.forEach((hall) => {
      hall.seatAssignments.forEach((seat) => {
        if (!perDept[seat.deptKey]) {
          perDept[seat.deptKey] = { totalAssigned: 0, halls: {} };
        }
        perDept[seat.deptKey].totalAssigned += 1;
        perDept[seat.deptKey].halls[hall.hallName] =
          (perDept[seat.deptKey].halls[hall.hallName] || 0) + 1;
      });
    });

    slot.cohorts.forEach((cohort) => {
      const summary = perDept[cohort.deptKey];
      if (!summary) {
        perDept[cohort.deptKey] = {
          totalAssigned: 0,
          halls: {},
          semester: cohort.semester,
          paper: cohort.paper,
          totalStudents: cohort.totalStudents,
        };
        return;
      }
      summary.semester = cohort.semester;
      summary.paper = cohort.paper;
      summary.totalStudents = cohort.totalStudents;
      if (summary.totalAssigned !== cohort.totalStudents) {
        throw new Error(
          `Allocation mismatch for ${cohort.deptCode} ${formatYearLabel(
            cohort.year
          )} on ${slot.dateLabel}.`
        );
      }
    });

    const hallPayload = hallPlans.map((hall) => {
      const departmentSummary = {};
      hall.seatAssignments.forEach((seat) => {
        departmentSummary[seat.deptKey] = (departmentSummary[seat.deptKey] || 0) + 1;
      });
      const seating = hall.seatAssignments.map((seat, index) => {
        const benchNumber = Math.floor(index / 2) + 1;
        const seatPosition = index % 2 === 0 ? "Left" : "Right";
        return {
          bench: benchNumber,
          seat: seatPosition,
          seatNumber: `${hall.hallName}-${String(index + 1).padStart(3, "0")}`,
          department: `${seat.deptCode}_${seat.year}`,
          semester: seat.semester,
          paper: seat.paper,
          student: null,
        };
      });
      return {
        hall: hall.hallName,
        examType: "theory",
        dateISO: slot.dateISO,
        dateLabel: slot.dateLabel,
        session: slot.session,
        totalSeats: seating.length,
        benchesUsed: Math.ceil(seating.length / 2),
        departments: Object.entries(departmentSummary).map(([deptKey, count]) => {
          const { deptCode, year } = splitDeptKey(deptKey);
          return { department: deptCode, year, students: count };
        }),
        seating,
      };
    });

    return { hallPlans: hallPayload, perDept };
  };

  const generateGlobalAllocations = (keys) => {
    const sessions = collectSessionsForKeys(keys);
    if (!sessions.length) {
      throw new Error("Timetable data missing for the selected cohorts.");
    }
    const slots = Object.values(
      sessions.reduce((acc, entry) => {
        if (!acc[entry.slotKey]) {
          acc[entry.slotKey] = {
            slotKey: entry.slotKey,
            dateISO: entry.dateISO,
            dateLabel: entry.dateLabel,
            session: entry.session,
            cohorts: [],
          };
        }
        acc[entry.slotKey].cohorts.push(entry);
        return acc;
      }, {})
    ).sort((a, b) => {
      const dateCompare = new Date(a.dateISO) - new Date(b.dateISO);
      if (dateCompare !== 0) return dateCompare;
      return a.session.localeCompare(b.session);
    });

    const allocationsByDept = {};
    const hallPlanList = [];

    slots.forEach((slot) => {
      const { hallPlans, perDept } = allocateSlotHalls(slot);
      hallPlanList.push(...hallPlans);

      Object.entries(perDept).forEach(([deptKey, summary]) => {
        if (summary.totalStudents <= 0) return;
        const halls = Object.entries(summary.halls).map(([hallName, students]) => ({
          hallName,
          students,
        }));
        if (!halls.length) return;
        const sessionEntry = {
          dateISO: slot.dateISO,
          dateLabel: slot.dateLabel,
          session: slot.session,
          semester: summary.semester,
          paper: summary.paper,
          totalStudents: summary.totalStudents,
          halls,
        };
        const filtered = (allocationsByDept[deptKey] || []).filter(
          (existing) =>
            !(
              existing.dateISO === sessionEntry.dateISO &&
              existing.session === sessionEntry.session &&
              existing.semester === sessionEntry.semester
            )
        );
        allocationsByDept[deptKey] = [...filtered, sessionEntry];
      });
    });

    Object.keys(allocationsByDept).forEach((deptKey) => {
      allocationsByDept[deptKey].sort((a, b) => {
        const dateCompare = new Date(a.dateISO) - new Date(b.dateISO);
        if (dateCompare !== 0) return dateCompare;
        if (a.session === b.session) return a.semester.localeCompare(b.semester);
        return a.session.localeCompare(b.session);
      });
    });

    return { allocationsByDept, hallPlans: hallPlanList };
  };

  const animateSeatAssignments = (data) => {
    const seatKeys = [];
    Object.entries(data).forEach(([deptKey, sessions]) => {
      sessions.forEach((session) => {
        session.halls.forEach((hall, idx) => {
          seatKeys.push(
            `${deptKey}_${session.dateISO}_${session.session}_${hall.hallName}_${idx}`
          );
        });
      });
    });
    setAnimatedSeats(new Set());
    seatKeys.forEach((seatKey, index) => {
      setTimeout(() => {
        setAnimatedSeats((prev) => new Set([...prev, seatKey]));
      }, index * 40);
    });
    return seatKeys.length;
  };

  const runAllocationFlow = async (keys) => {
    const hallError = validateHallLocks();
    if (hallError) {
      alert(hallError);
      return;
    }
    if (!keys.length) {
      alert("No eligible cohorts were selected for allocation.");
      return;
    }
    const studentLockError = validateStudentLocks(keys);
    if (studentLockError) {
      alert(studentLockError);
      return;
    }

    setAllocating(true);
    try {
      const { allocationsByDept, hallPlans } = generateGlobalAllocations(keys);
      setAllocations(allocationsByDept);
      persistHallAllocationPayload(hallPlans);
      setHallPlanSessions(hallPlans);
      const seatCount = animateSeatAssignments(allocationsByDept);
      if (!seatCount) {
        setAnimatedSeats(new Set());
      }
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to build hall allocation plan.");
    } finally {
      setTimeout(() => setAllocating(false), 600);
    }
  };

  const slotSummaries = useMemo(() => {
    if (!hallPlanSessions.length) return [];
    const grouped = hallPlanSessions.reduce((acc, entry) => {
      const key = `${entry.dateISO}_${entry.session}`;
      if (!acc[key]) {
        acc[key] = {
          key,
          dateISO: entry.dateISO,
          dateLabel: entry.dateLabel || formatSlotDateLabel(entry.dateISO),
          session: entry.session,
          halls: [],
        };
      }
      acc[key].halls.push({
        hallName: entry.hall,
        totalSeats: entry.totalSeats,
        benchesUsed: entry.benchesUsed,
        departments: entry.departments || [],
      });
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => {
      const dateCompare = new Date(a.dateISO) - new Date(b.dateISO);
      if (dateCompare !== 0) return dateCompare;
      return a.session.localeCompare(b.session);
    });
  }, [hallPlanSessions]);

  const handleStudentCountChange = (key, value) => {
    const sanitized = value.replace(/[^0-9]/g, "");
    setPendingCounts((prev) => ({ ...prev, [key]: sanitized }));
  };

  const handleLockStudentCount = (key) => {
    const rawValue = pendingCounts[key];
    const numericValue = Number(rawValue);
    if (!numericValue || numericValue <= 0) {
      alert("Enter a valid student count before locking.");
      return;
    }
    if (
      !window.confirm(
        "Once locked, this semester's student count cannot be edited. Continue?"
      )
    ) {
      return;
    }
    setStudentCounts((prev) => ({
      ...prev,
      [key]: { value: numericValue, locked: true, lockedAt: new Date().toISOString() },
    }));
    setPendingCounts((prev) => ({ ...prev, [key]: "" }));
  };

  const handleHallBenchChange = (hall, value) => {
    const sanitized = value.replace(/[^0-9]/g, "");
    setPendingHallBenchCounts((prev) => ({ ...prev, [hall]: sanitized }));
  };

  const handleLockHallBench = (hall) => {
    const rawValue = pendingHallBenchCounts[hall];
    const numericValue = Number(rawValue);
    if (!numericValue || numericValue <= 0) {
      alert("Enter a valid bench count before locking.");
      return;
    }
    if (
      !window.confirm(
        `Lock ${numericValue} benches for ${hall}? This hall capacity will be fixed until reset.`
      )
    ) {
      return;
    }
    setHallBenchCounts((prev) => ({
      ...prev,
      [hall]: { value: numericValue, locked: true, lockedAt: new Date().toISOString() },
    }));
    setPendingHallBenchCounts((prev) => ({ ...prev, [hall]: "" }));
  };

  const handleAllocate = (key) => {
    const existingKeys = Object.keys(allocations);
    const keysToAllocate = Array.from(new Set([...existingKeys, key])).filter(
      (entryKey) => getStatus(entryKey) === "completed"
    );
    runAllocationFlow(keysToAllocate);
  };

  const handleAllocateAll = () => {
    const keysToAllocate = departmentYearKeys
      .map(({ key }) => key)
      .filter((key) => getStatus(key) === "completed");
    if (!keysToAllocate.length) {
      alert("No completed timetables with locked student counts were found.");
      return;
    }
    runAllocationFlow(keysToAllocate);
  };

  useEffect(() => {
    if (!completedDepartmentKeys.length) {
      autoAllocationSignatureRef.current = "";
      return;
    }
    const hallError = validateHallLocks();
    if (hallError) return;
    const studentError = validateStudentLocks(completedDepartmentKeys);
    if (studentError) return;
    const signature = JSON.stringify([...completedDepartmentKeys].sort());
    if (autoAllocationSignatureRef.current === signature) return;
    runAllocationFlow(completedDepartmentKeys);
    autoAllocationSignatureRef.current = signature;
  }, [completedDepartmentKeys, hallConfigs, hallBenchCounts, studentCounts, timetableData]);

  return (
    <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "1.5rem" }}>
      <header style={{ marginBottom: "1.5rem" }}>
        <p
          style={{
            margin: 0,
            fontSize: "0.75rem",
            letterSpacing: "0.4em",
            color: "#6366f1",
          }}
        >
          AAASC · HALL AUTOMATION
        </p>
        <h1 style={{ margin: "0.3rem 0 0", fontSize: "2rem", color: "#0f172a" }}>
          Auto Hall Allocation
        </h1>
        <p style={{ margin: "0.25rem 0 0", color: "#475569" }}>
          Once a timetable is marked completed, feed the student count and auto-assign
          halls for every FN/AN session.
        </p>
      </header>

      {/* Status overview */}
      <section
        style={{
          background: "white",
          borderRadius: "1.25rem",
          boxShadow: "0 12px 32px rgba(15,23,42,0.08)",
          padding: "1.25rem",
          marginBottom: "1.5rem",
        }}
      >
        <h2 style={{ margin: 0, marginBottom: "0.75rem", color: "#1e3a8a" }}>
          Timetable completion overview
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              minWidth: "620px",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr style={{ background: "#4338ca", color: "white" }}>
                <th style={{ padding: "0.75rem", textAlign: "left" }}>Department</th>
                {years.map((year) => (
                  <th key={year} style={{ padding: "0.75rem", textAlign: "center" }}>
                    {formatYearLabel(year)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {departments.map((dept) => (
                <tr key={dept.code}>
                  <td
                    style={{
                      padding: "0.75rem",
                      backgroundColor: "#f8fafc",
                      fontWeight: 600,
                      color: "#0f172a",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    {dept.code}
                  </td>
                  {years.map((year) => {
                    const key = `${dept.code}_${year}`;
                    const status = getStatus(key);
                    const color =
                      status === "completed"
                        ? "#16a34a"
                        : status === "in_process"
                          ? "#f97316"
                          : "#94a3b8";
                    const label =
                      status === "completed"
                        ? "✓ Done"
                        : status === "in_process"
                          ? "⏳ In progress"
                          : "— Pending";
                    return (
                      <td
                        key={key}
                        style={{
                          padding: "0.75rem",
                          textAlign: "center",
                          borderBottom: "1px solid #e2e8f0",
                          color,
                          fontWeight: 700,
                        }}
                      >
                        {label}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Student counts & hall settings */}
      <section
        style={{
          background: "white",
          borderRadius: "1.25rem",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
          padding: "1.5rem",
          marginBottom: "1.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: "2 1 480px" }}>
            <h3 style={{ margin: 0, marginBottom: "0.5rem", color: "#0f172a" }}>
              Student counts per cohort
            </h3>
            <p style={{ margin: 0, marginBottom: "0.7rem", color: "#475569" }}>
              Enter how many students are appearing for the upcoming exams.
              <span style={{ display: "block", fontSize: "0.8rem", color: "#ef4444", marginTop: "0.25rem" }}>
                🔒 Once locked, the count stays fixed for that semester.
              </span>
            </p>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  minWidth: "520px",
                  borderCollapse: "collapse",
                  backgroundColor: "#f8fafc",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#e2e8f0" }}>
                    <th style={{ padding: "0.75rem", textAlign: "left" }}>Department</th>
                    {years.map((year) => (
                      <th key={year} style={{ padding: "0.75rem" }}>
                        {formatYearLabel(year)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept) => (
                    <tr key={dept.code}>
                      <td
                        style={{
                          padding: "0.65rem",
                          borderBottom: "1px solid #e2e8f0",
                          fontWeight: 600,
                          color: "#0f172a",
                        }}
                      >
                        {dept.code}
                      </td>
                      {years.map((year) => {
                        const baseKey = `${dept.code}_${year}`;
                        return (
                          <td
                            key={baseKey}
                            style={{
                              padding: "0.65rem",
                              borderBottom: "1px solid #e2e8f0",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.5rem",
                              }}
                            >
                              {semesterOptions.map((semester) => {
                                const countKey = getSemesterCountKey(baseKey, semester);
                                const entry = studentCounts[countKey];
                                const locked = entry?.locked;
                                const value = entry?.value || 0;
                                const pendingValue = pendingCounts[countKey] ?? "";
                                return (
                                  <div
                                    key={countKey}
                                    style={{
                                      padding: "0.45rem",
                                      borderRadius: "0.65rem",
                                      backgroundColor: locked ? "#dcfce7" : "#eef2ff",
                                      border: locked
                                        ? "1px solid #16a34a"
                                        : "1px solid #cbd5f5",
                                    }}
                                  >
                                    <div
                                      style={{
                                        fontSize: "0.75rem",
                                        fontWeight: 600,
                                        color: "#0f172a",
                                        marginBottom: "0.3rem",
                                      }}
                                    >
                                      {semester} Semester
                                    </div>
                                    {locked ? (
                                      <div
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "space-between",
                                          fontWeight: 600,
                                          color: "#166534",
                                        }}
                                      >
                                        <span>{value} students</span>
                                        <span role="img" aria-label="locked">
                                          🔒
                                        </span>
                                      </div>
                                    ) : (
                                      <div
                                        style={{
                                          display: "flex",
                                          gap: "0.4rem",
                                          alignItems: "center",
                                        }}
                                      >
                                        <input
                                          type="number"
                                          min="0"
                                          value={pendingValue}
                                          onChange={(e) =>
                                            handleStudentCountChange(countKey, e.target.value)
                                          }
                                          placeholder="0"
                                          style={{
                                            flex: 1,
                                            padding: "0.35rem",
                                            borderRadius: "0.45rem",
                                            border: "1px solid #cbd5f5",
                                          }}
                                        />
                                        <button
                                          onClick={() => handleLockStudentCount(countKey)}
                                          disabled={!pendingValue || allocating}
                                          style={{
                                            padding: "0.35rem 0.75rem",
                                            borderRadius: "0.45rem",
                                            border: "none",
                                            backgroundColor: pendingValue
                                              ? "#2563eb"
                                              : "#cbd5f5",
                                            color: "white",
                                            fontWeight: 600,
                                            cursor:
                                              pendingValue && !allocating ? "pointer" : "not-allowed",
                                            transition: "0.2s",
                                          }}
                                        >
                                          Lock
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div
            style={{
              flex: "1 1 260px",
              backgroundColor: "#eef2ff",
              borderRadius: "1.1rem",
              padding: "1rem",
            }}
          >
            <h4 style={{ margin: "0 0 0.5rem 0", color: "#312e81" }}>
              Hall settings
            </h4>
            <label
              style={{
                display: "block",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "#312e81",
                marginBottom: "0.35rem",
              }}
            >
              Students per hall (10–20)
            </label>
            <input
              type="range"
              min="10"
              max="20"
              value={hallCapacity}
              onChange={(e) => setHallCapacity(parseInt(e.target.value, 10))}
              style={{ width: "100%" }}
            />
            <div
              style={{
                textAlign: "center",
                fontWeight: 700,
                color: "#1e293b",
                marginBottom: "1rem",
              }}
            >
              {hallCapacity} students / hall
            </div>

            <label
              style={{
                display: "block",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "#312e81",
                marginBottom: "0.35rem",
              }}
            >
              Hall name pool (comma separated)
            </label>
            <textarea
              value={hallPool}
              onChange={(e) => setHallPool(e.target.value)}
              rows={4}
              style={{
                width: "100%",
                borderRadius: "0.9rem",
                border: "1px solid #c7d2fe",
                padding: "0.6rem",
              }}
            />
            <div
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                borderRadius: "0.9rem",
                backgroundColor: "white",
                border: "1px solid #c7d2fe",
              }}
            >
              <h5 style={{ margin: "0 0 0.4rem 0", color: "#312e81" }}>
                Hall bench capacity (lock per hall)
              </h5>
              <div
                style={{
                  maxHeight: "220px",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                {availableHalls.length === 0 && (
                  <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                    Add hall names above to configure benches.
                  </div>
                )}
                {availableHalls.map((hall) => {
                  const entry = hallBenchCounts[hall];
                  const locked = entry?.locked;
                  const value = entry?.value || 0;
                  const pendingValue = pendingHallBenchCounts[hall] ?? "";
                  return (
                    <div
                      key={hall}
                      style={{
                        borderRadius: "0.65rem",
                        border: locked ? "1px solid #16a34a" : "1px solid #e5e7eb",
                        backgroundColor: locked ? "#dcfce7" : "#f8fafc",
                        padding: "0.5rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "0.35rem",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            color: "#0f172a",
                          }}
                        >
                          {hall}
                        </span>
                        {locked && (
                          <span
                            style={{
                              fontSize: "0.75rem",
                              color: "#166534",
                              fontWeight: 600,
                            }}
                          >
                            🔒 Locked
                          </span>
                        )}
                      </div>
                      {locked ? (
                        <div
                          style={{
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            color: "#166534",
                          }}
                        >
                          {value} benches
                        </div>
                      ) : (
                        <div
                          style={{
                            display: "flex",
                            gap: "0.5rem",
                            alignItems: "center",
                          }}
                        >
                          <input
                            type="number"
                            min="0"
                            value={pendingValue}
                            onChange={(e) => handleHallBenchChange(hall, e.target.value)}
                            placeholder="Benches"
                            style={{
                              flex: 1,
                              padding: "0.35rem",
                              borderRadius: "0.45rem",
                              border: "1px solid #cbd5f5",
                            }}
                          />
                          <button
                            onClick={() => handleLockHallBench(hall)}
                            disabled={!pendingValue || allocating}
                            style={{
                              padding: "0.35rem 0.75rem",
                              borderRadius: "0.45rem",
                              border: "none",
                              backgroundColor: pendingValue ? "#2563eb" : "#cbd5f5",
                              color: "white",
                              fontWeight: 600,
                              cursor: pendingValue && !allocating ? "pointer" : "not-allowed",
                              transition: "0.2s",
                            }}
                          >
                            Lock
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Actions */}
      <section
        style={{
          background: "white",
          borderRadius: "1.25rem",
          boxShadow: "0 10px 26px rgba(15,23,42,0.08)",
          padding: "1.25rem",
          marginBottom: "1.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.8rem",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h3 style={{ margin: 0, color: "#0f172a" }}>Allocation actions</h3>
          <button
            onClick={handleAllocateAll}
            disabled={allocating}
            style={{
              padding: "0.8rem 1.6rem",
              borderRadius: "999px",
              border: "none",
              background: allocating
                ? "linear-gradient(135deg, rgba(156,163,175,0.9), rgba(107,114,128,0.95))"
                : "linear-gradient(135deg, rgba(59,130,246,0.9), rgba(99,102,241,0.95))",
              color: "white",
              fontWeight: 600,
              cursor: allocating ? "not-allowed" : "pointer",
              boxShadow: allocating ? "0 4px 8px rgba(0,0,0,0.1)" : "0 8px 16px rgba(79,70,229,0.2)",
              opacity: allocating ? 0.7 : 1,
              transition: "all 0.3s",
            }}
          >
            {allocating ? "⏳ Allocating all..." : "⚙️ Allocate all completed"}
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {departmentYearKeys.map(({ key, dept, year }) => (
            <div
              key={key}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "1rem",
                padding: "1rem",
                backgroundColor: "#f8fafc",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.8rem",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: "#0f172a" }}>
                  {dept.code} · {formatYearLabel(year)}
                </div>
                <div style={{ color: "#475569", fontSize: "0.9rem" }}>
                  Status:{" "}
                  {getStatus(key) === "completed"
                    ? "Timetable completed"
                    : getStatus(key) === "in_process"
                      ? "Timetable in progress"
                      : "Timetable pending"}
                </div>
              </div>
              <button
                onClick={() => handleAllocate(key)}
                disabled={getStatus(key) !== "completed" || allocating}
                style={{
                  padding: "0.7rem 1.5rem",
                  borderRadius: "999px",
                  border: "none",
                  backgroundColor: getStatus(key) === "completed" && !allocating ? "#16a34a" : "#cbd5f5",
                  color: getStatus(key) === "completed" && !allocating ? "white" : "#64748b",
                  cursor: getStatus(key) === "completed" && !allocating ? "pointer" : "not-allowed",
                  fontWeight: 600,
                  opacity: allocating ? 0.7 : 1,
                  transition: "all 0.3s",
                }}
              >
                {allocating ? "⏳ Allocating..." : "🚀 Auto allocate"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Session hall usage overview */}
      <section style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: "1.25rem",
            padding: "1.5rem",
            boxShadow: "0 10px 30px rgba(102, 126, 234, 0.3)",
            color: "white",
          }}
        >
          <h2 style={{ margin: 0, color: "white", fontSize: "1.5rem", fontWeight: 700 }}>
            📊 Session-wise Hall Usage
          </h2>
          <p style={{ margin: "0.5rem 0 0", color: "rgba(255,255,255,0.9)", fontSize: "0.95rem" }}>
            Complete overview of hall assignments for every FN/AN session with occupancy metrics
          </p>
        </div>
        
        {/* Summary Statistics */}
        {slotSummaries.length > 0 && (() => {
          const totalSessions = slotSummaries.length;
          const totalHallsUsed = slotSummaries.reduce((sum, slot) => sum + slot.halls.length, 0);
          const totalStudents = slotSummaries.reduce(
            (sum, slot) => sum + slot.halls.reduce((s, h) => s + h.totalSeats, 0),
            0
          );
          const avgHallsPerSession = totalSessions > 0 ? (totalHallsUsed / totalSessions).toFixed(1) : 0;
          return (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1rem",
                marginBottom: "0.5rem",
              }}
            >
              <div
                style={{
                  background: "white",
                  borderRadius: "1rem",
                  padding: "1.25rem",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  border: "2px solid #e2e8f0",
                }}
              >
                <div style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600, marginBottom: "0.5rem" }}>
                  Total Sessions
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a" }}>
                  {totalSessions}
                </div>
              </div>
              <div
                style={{
                  background: "white",
                  borderRadius: "1rem",
                  padding: "1.25rem",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  border: "2px solid #e2e8f0",
                }}
              >
                <div style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600, marginBottom: "0.5rem" }}>
                  Total Hall Assignments
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a" }}>
                  {totalHallsUsed}
                </div>
              </div>
              <div
                style={{
                  background: "white",
                  borderRadius: "1rem",
                  padding: "1.25rem",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  border: "2px solid #e2e8f0",
                }}
              >
                <div style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600, marginBottom: "0.5rem" }}>
                  Total Students Allocated
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a" }}>
                  {totalStudents}
                </div>
              </div>
              <div
                style={{
                  background: "white",
                  borderRadius: "1rem",
                  padding: "1.25rem",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  border: "2px solid #e2e8f0",
                }}
              >
                <div style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600, marginBottom: "0.5rem" }}>
                  Avg Halls/Session
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a" }}>
                  {avgHallsPerSession}
                </div>
              </div>
            </div>
          );
        })()}
        {slotSummaries.length === 0 ? (
          <div
            style={{
              padding: "3rem 2rem",
              borderRadius: "1.5rem",
              background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
              textAlign: "center",
              color: "#475569",
              border: "2px dashed #cbd5e1",
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            }}
          >
            <div style={{ fontSize: "4rem", marginBottom: "1rem", filter: "grayscale(0.3)" }}>🏛️</div>
            <div
              style={{
                fontSize: "1.25rem",
                fontWeight: 700,
                marginBottom: "0.5rem",
                color: "#0f172a",
              }}
            >
              No Hall Allocations Yet
            </div>
            <div style={{ fontSize: "0.95rem", color: "#64748b", maxWidth: "400px", margin: "0 auto" }}>
              Complete timetables, lock student counts, and run allocation to generate session-wise hall
              assignments.
            </div>
          </div>
        ) : (
          slotSummaries.map((slot) => (
            <div
              key={slot.key}
              style={{
                background: "white",
                borderRadius: "1.2rem",
                padding: "1.5rem",
                boxShadow: "0 14px 32px rgba(15,23,42,0.08)",
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "1.5rem",
                  paddingBottom: "1rem",
                  borderBottom: "2px solid #e2e8f0",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div
                    style={{
                      background: slot.session === "FN" 
                        ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)"
                        : "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                      color: "white",
                      padding: "0.75rem 1rem",
                      borderRadius: "1rem",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    }}
                  >
                    {slot.session === "FN" ? "🌅 FN" : "🌆 AN"}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 700,
                        color: "#0f172a",
                        marginBottom: "0.25rem",
                      }}
                    >
                      📅 {slot.dateLabel}
                    </div>
                    <div style={{ color: "#64748b", fontWeight: 500, fontSize: "0.9rem" }}>
                      {slot.halls.length} hall{slot.halls.length !== 1 ? "s" : ""} allocated
                    </div>
                  </div>
                </div>
                {allocating && (
                  <span
                    style={{
                      padding: "0.6rem 1.25rem",
                      borderRadius: "999px",
                      background: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
                      color: "#312e81",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      border: "1px solid #c7d2fe",
                    }}
                  >
                    <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>
                      ⚙️
                    </span>
                    Processing...
                  </span>
                )}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                  gap: "1.25rem",
                }}
              >
                {slot.halls.map((hall) => {
                  const isLowPriority = ["CSLAB", "LIB"].includes(hall.hallName.toUpperCase());
                  const hallConfig = hallConfigs.find((h) => h.name === hall.hallName);
                  const maxCapacity = hallConfig?.capacity || hallCapacity;
                  const occupancyPercent = maxCapacity > 0 ? Math.round((hall.totalSeats / maxCapacity) * 100) : 0;
                  const getOccupancyColor = () => {
                    if (occupancyPercent >= 90) return "#ef4444"; // Red - nearly full
                    if (occupancyPercent >= 70) return "#f59e0b"; // Orange - mostly full
                    return "#22c55e"; // Green - good capacity
                  };
                  return (
                    <div
                      key={`${slot.key}_${hall.hallName}`}
                      style={{
                        border: isLowPriority ? "2px solid #fbbf24" : "2px solid #e2e8f0",
                        borderRadius: "1rem",
                        padding: "1.25rem",
                        background: isLowPriority ? "#fffbeb" : "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        transition: "transform 0.2s, box-shadow 0.2s",
                        position: "relative",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.12)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
                      }}
                    >
                      {isLowPriority && (
                        <div
                          style={{
                            position: "absolute",
                            top: "0.5rem",
                            right: "0.5rem",
                            fontSize: "0.7rem",
                            padding: "0.2rem 0.5rem",
                            borderRadius: "999px",
                            background: "#fbbf24",
                            color: "#78350f",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                          }}
                        >
                          Low Priority
                        </div>
                      )}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: "0.75rem",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontWeight: 800,
                              color: "#0f172a",
                              fontSize: "1.25rem",
                              letterSpacing: "-0.5px",
                              marginBottom: "0.25rem",
                            }}
                          >
                            🏛️ {hall.hallName}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 500 }}>
                            {hall.benchesUsed || Math.ceil(hall.totalSeats / 2)} benches
                          </div>
                        </div>
                        <div
                          style={{
                            textAlign: "right",
                            background: "white",
                            padding: "0.5rem 0.75rem",
                            borderRadius: "0.75rem",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a" }}>
                            {hall.totalSeats}
                          </div>
                          <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 600 }}>
                            students
                          </div>
                        </div>
                      </div>
                      
                      {/* Capacity Meter */}
                      <div style={{ marginBottom: "0.75rem" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "0.35rem",
                          }}
                        >
                          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>
                            Occupancy
                          </span>
                          <span
                            style={{
                              fontSize: "0.75rem",
                              color: getOccupancyColor(),
                              fontWeight: 700,
                            }}
                          >
                            {occupancyPercent}%
                          </span>
                        </div>
                        <div
                          style={{
                            width: "100%",
                            height: "8px",
                            background: "#e2e8f0",
                            borderRadius: "999px",
                            overflow: "hidden",
                            position: "relative",
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(occupancyPercent, 100)}%`,
                              height: "100%",
                              background: `linear-gradient(90deg, ${getOccupancyColor()} 0%, ${getOccupancyColor()}dd 100%)`,
                              borderRadius: "999px",
                              transition: "width 0.5s ease",
                            }}
                          />
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "0.25rem" }}>
                          {hall.totalSeats} / {maxCapacity} capacity
                        </div>
                      </div>

                      {/* Department Breakdown */}
                      <div
                        style={{
                          background: "white",
                          borderRadius: "0.75rem",
                          padding: "0.85rem",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: "#475569",
                            marginBottom: "0.5rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                          }}
                        >
                          Departments
                        </div>
                        {hall.departments.length === 0 ? (
                          <span style={{ fontSize: "0.85rem", color: "#94a3b8", fontStyle: "italic" }}>
                            No department data
                          </span>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                            {hall.departments.map((dept, idx) => (
                              <div
                                key={`${hall.hallName}_${dept.department}_${dept.year}_${idx}`}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "0.5rem",
                                  background: "#f8fafc",
                                  borderRadius: "0.5rem",
                                  fontSize: "0.85rem",
                                }}
                              >
                                <span style={{ fontWeight: 600, color: "#0f172a" }}>
                                  {dept.department} · {formatYearLabel(dept.year || "1")}
                                </span>
                                <span
                                  style={{
                                    fontWeight: 700,
                                    color: "#475569",
                                    background: "white",
                                    padding: "0.2rem 0.5rem",
                                    borderRadius: "0.4rem",
                                    fontSize: "0.8rem",
                                  }}
                                >
                                  {dept.students}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>

      {/* CSS Animations */}
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes seatPop {
          0% {
            opacity: 0;
            transform: scale(0) rotate(-180deg);
          }
          50% {
            transform: scale(1.1) rotate(5deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) rotate(0deg);
          }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default HallAllocation;