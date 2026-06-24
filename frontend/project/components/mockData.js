export const initialBatches = [
  {
    id: "b1",
    name: "Batch Alpha",
    course: "Full Stack Development",
    trainer: "Karthik Rajan",
    startDate: "2024-01-15",
    color: "#3b82f6",
    students: [
      { id: "s1", name: "Arun Kumar", rollNo: "FS001" },
      { id: "s2", name: "Deepa Nair", rollNo: "FS002" },
      { id: "s3", name: "Praveen Selvaraj", rollNo: "FS003" },
      { id: "s4", name: "Meena Sundaram", rollNo: "FS004" },
      { id: "s5", name: "Suresh Balaji", rollNo: "FS005" },
      { id: "s6", name: "Kavitha Murugan", rollNo: "FS006" },
    ]
  },
  {
    id: "b2",
    name: "Batch Beta",
    course: "Data Science & ML",
    trainer: "Priya Lakshmi",
    startDate: "2024-01-20",
    color: "#a855f7",
    students: [
      { id: "s7", name: "Rajesh Chandran", rollNo: "DS001" },
      { id: "s8", name: "Anitha Baskaran", rollNo: "DS002" },
      { id: "s9", name: "Vikram Natarajan", rollNo: "DS003" },
      { id: "s10", name: "Sudha Krishnan", rollNo: "DS004" },
      { id: "s11", name: "Murugan Pillai", rollNo: "DS005" },
    ]
  },
  {
    id: "b3",
    name: "Batch Gamma",
    course: "UI/UX Design",
    trainer: "Sundar Raman",
    startDate: "2024-02-01",
    color: "#22c55e",
    students: [
      { id: "s12", name: "Lavanya Menon", rollNo: "UX001" },
      { id: "s13", name: "Harish Venkat", rollNo: "UX002" },
      { id: "s14", name: "Nithya Raghavan", rollNo: "UX003" },
      { id: "s15", name: "Arjun Gopal", rollNo: "UX004" },
    ]
  },
  {
    id: "b4",
    name: "Batch Delta",
    course: "DevOps & Cloud",
    trainer: "Ramesh Iyer",
    startDate: "2024-02-05",
    color: "#f59e0b",
    students: [
      { id: "s16", name: "Senthil Kumar", rollNo: "DO001" },
      { id: "s17", name: "Padma Subramaniam", rollNo: "DO002" },
      { id: "s18", name: "Ganesh Babu", rollNo: "DO003" },
      { id: "s19", name: "Revathi Shankar", rollNo: "DO004" },
      { id: "s20", name: "Manoj Durai", rollNo: "DO005" },
      { id: "s21", name: "Chithra Vijay", rollNo: "DO006" },
      { id: "s22", name: "Balaji Swaminathan", rollNo: "DO007" },
    ]
  }
];

// Generate realistic attendance for past 14 days
const generateAttendance = () => {
  const attendance = {};
  const today = new Date();

  initialBatches.forEach(batch => {
    batch.students.forEach(student => {
      for (let i = 13; i >= 1; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) continue;
        const key = `${student.id}_${dateStr}`;
        // ~85% attendance rate
        attendance[key] = Math.random() > 0.15 ? "present" : "absent";
      }
    });
  });

  return attendance;
};

export const initialAttendance = generateAttendance();