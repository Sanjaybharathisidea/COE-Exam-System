export const facultyMembers = [
  {
    name: "Dr. N. Shanmugapriya",
    department: "Computer Science",
    title: "Assistant Professor & Head",
  },
  {
    name: "Mr. M. Chinnusamy",
    department: "Computer Science",
    title: "Assistant Professor",
  },
  {
    name: "Dr. M. Maignanam",
    department: "BBA",
    title: "Assistant Professor & Head",
  },
  {
    name: "Dr. R. Mohan",
    department: "BBA",
    title: "Assistant Professor",
  },
  {
    name: "Dr. N. Poornima",
    department: "BBA",
    title: "Assistant Professor",
  },
  {
    name: "Dr. S. Yazhini",
    department: "B.Com",
    title: "Assistant Professor & Head",
  },
  {
    name: "Dr. M. Balasubramani",
    department: "B.Com",
    title: "Assistant Professor",
  },
  {
    name: "Dr. D. Saravanakumar",
    department: "B.Com",
    title: "Assistant Professor",
  },
  {
    name: "Dr. V. Chitra",
    department: "B.Com",
    title: "Assistant Professor",
  },
  {
    name: "Dr. S. Prema",
    department: "BCA",
    title: "Assistant Professor & Head",
  },
  {
    name: "Dr. S. Dhamodharavadhani",
    department: "BCA",
    title: "Assistant Professor",
  },
  {
    name: "Ms. Menaka",
    department: "BCA",
    title: "Assistant Professor",
  },
  {
    name: "Dr. E. Thirumalai Raja",
    department: "English",
    title: "Assistant Professor & Head",
  },
  {
    name: "Dr. P. Saravanan",
    department: "English",
    title: "Assistant Professor",
  },
  {
    name: "Mr. Ramaswamy",
    department: "English",
    title: "Guest Faculty",
  },
  {
    name: "Dr. S. Nalini",
    department: "Mathematics",
    title: "Assistant Professor & Head",
  },
  {
    name: "Dr. S. Saranya",
    department: "Mathematics",
    title: "Assistant Professor",
  },
  {
    name: "Dr. M. Vasanthakumari",
    department: "Tamil",
    title: "Assistant Professor & Head",
  },
  {
    name: "Dr. S. Muppidathi",
    department: "Tamil",
    title: "Assistant Professor",
  },
  {
    name: "Mr. Sakthivel",
    department: "Tamil",
    title: "Guest Faculty",
  },
  {
    name: "Dr. P. Jegan",
    department: "Library",
    title: "Librarian",
  },
  {
    name: "Dr. N. Senthilkumar",
    department: "Physical Education",
    title: "Physical Director",
  },
  {
    name: "Dr. K. Venkatachalam",
    department: "Principal",
    title: "Principal",
  },
  {
    name: "Mr. M. Ramanikandan",
    department: "Administration",
    title: "Secretary & Assistant Commissioner",
  },
];

export const facultyDepartments = Array.from(
  new Set(facultyMembers.map((f) => f.department))
);

