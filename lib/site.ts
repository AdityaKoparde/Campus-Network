/**
 * Everything a new campus needs to change lives in this file.
 * See README.md → "Make it your own college".
 */
export const SITE = {
  name: "Campus Network",
  tagline: "Every doubt has a classmate who has already solved it.",
  bugEmail: "adityakoparde001@gmail.com",
};

/** Opens the reader's mail app with a bug report ready to send. */
export const BUG_MAILTO = `mailto:${SITE.bugEmail}?subject=${encodeURIComponent(
  `${SITE.name} — bug report`,
)}`;

/** The campus this board was built for. */
export const CAMPUS = {
  college: "Visvesvaraya Technological University, Belagavi",
  short: "VTU Belagavi",
  city: "Belagavi",
};

export const COLLEGES = [
  CAMPUS.college,
  "KLS Gogte Institute of Technology, Belagavi",
  "S.G. Balekundri Institute of Technology, Belagavi",
  "Jain College of Engineering, Belagavi",
  "Angadi Institute of Technology & Management, Belagavi",
  "Maratha Mandal Engineering College, Belagavi",
  "B.V. Bhoomaraddi College of Engineering, Hubballi",
  "RV College of Engineering, Bengaluru",
  "BMS College of Engineering, Bengaluru",
  "NITK Surathkal",
];

export const DEPARTMENTS = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Science",
  "Engineering",
  "Humanities",
  "Management",
];

/**
 * Real VTU course codes and titles, B.E. 2022 scheme, CSE stream, semesters I
 * to VIII. Source: vtu.ac.in → UG Scheme & Syllabus →
 *   I/II sem:  pdf/2022syll/csesch.pdf
 *   III–VIII:  pdf/2022_3to8/38csesch.pdf
 *
 * Codes and titles are copied exactly as the university prints them, including
 * option-group suffixes (BCS306A, BCSL358B, BIS654C, BAIL657C …) and elective
 * codes that carry another board's prefix (BAD714D, BAI654D). A student can find
 * their subject by typing "BCS403", "dbms" or "machine".
 *
 * Where the scheme leaves a code without a published title (BCS755D, the
 * BCS801x/BCS802x online electives) it is left out rather than guessed.
 */
export const COURSES = [
  // I semester — CSE stream, physics group and chemistry group
  { code: "BMATS101", title: "Mathematics-I for CSE Stream", department: "Mathematics" },
  { code: "BPHYS102", title: "Applied Physics for CSE Stream", department: "Physics" },
  { code: "BCHES102", title: "Applied Chemistry for CSE Stream", department: "Science" },
  { code: "BPOPS103", title: "Principles of Programming Using C", department: "Computer Science" },
  { code: "BCEDK103", title: "Computer-Aided Engineering Drawing", department: "Engineering" },
  { code: "BESCK104A", title: "Introduction to Civil Engineering", department: "Engineering" },
  { code: "BESCK104B", title: "Introduction to Electrical Engineering", department: "Engineering" },
  { code: "BESCK104C", title: "Introduction to Electronics Communication", department: "Engineering" },
  { code: "BESCK104D", title: "Introduction to Mechanical Engineering", department: "Engineering" },
  { code: "BESCK104E", title: "Introduction to C Programming", department: "Engineering" },
  { code: "BETCK105A", title: "Smart Materials and Systems", department: "Engineering" },
  { code: "BETCK105B", title: "Green Buildings", department: "Engineering" },
  { code: "BETCK105C", title: "Introduction to Nano Technology", department: "Engineering" },
  { code: "BETCK105D", title: "Introduction to Sustainable Engineering", department: "Engineering" },
  { code: "BETCK105E", title: "Renewable Energy Sources", department: "Engineering" },
  { code: "BETCK105F", title: "Waste Management", department: "Engineering" },
  { code: "BETCK105G", title: "Emerging Applications of Biosensors", department: "Engineering" },
  { code: "BETCK105H", title: "Introduction to Internet of Things (IoT)", department: "Engineering" },
  { code: "BETCK105I", title: "Introduction to Cyber Security", department: "Engineering" },
  { code: "BETCK105J", title: "Introduction to Embedded System", department: "Engineering" },
  { code: "BPLCK105A", title: "Introduction to Web Programming", department: "Computer Science" },
  { code: "BPLCK105B", title: "Introduction to Python Programming", department: "Computer Science" },
  { code: "BPLCK105C", title: "Basics of Java Programming", department: "Computer Science" },
  { code: "BPLCK105D", title: "Introduction to C++ Programming", department: "Computer Science" },
  { code: "BENGK106", title: "Communicative English", department: "Humanities" },
  { code: "BPWSK106", title: "Professional Writing Skills in English", department: "Humanities" },
  { code: "BKSKK107", title: "Samskrutika Kannada", department: "Humanities" },
  { code: "BKBKK107", title: "Balake Kannada", department: "Humanities" },
  { code: "BICOK107", title: "Indian Constitution", department: "Humanities" },
  { code: "BIDTK158", title: "Innovation and Design Thinking", department: "Management" },
  { code: "BSFHK158", title: "Scientific Foundations of Health", department: "Science" },

  // II semester — CSE stream
  { code: "BMATS201", title: "Mathematics-II for CSE Stream", department: "Mathematics" },
  { code: "BPHYS202", title: "Applied Physics for CSE Stream", department: "Physics" },
  { code: "BCHES202", title: "Applied Chemistry for CSE Stream", department: "Science" },
  { code: "BPOPS203", title: "Principles of Programming Using C", department: "Computer Science" },
  { code: "BCEDK203", title: "Computer-Aided Engineering Drawing", department: "Engineering" },
  { code: "BESCK204A", title: "Introduction to Civil Engineering", department: "Engineering" },
  { code: "BESCK204B", title: "Introduction to Electrical Engineering", department: "Engineering" },
  { code: "BESCK204C", title: "Introduction to Electronics Communication", department: "Engineering" },
  { code: "BESCK204D", title: "Introduction to Mechanical Engineering", department: "Engineering" },
  { code: "BESCK204E", title: "Introduction to C Programming", department: "Engineering" },
  { code: "BETCK205A", title: "Smart Materials and Systems", department: "Engineering" },
  { code: "BETCK205B", title: "Green Buildings", department: "Engineering" },
  { code: "BETCK205C", title: "Introduction to Nano Technology", department: "Engineering" },
  { code: "BETCK205D", title: "Introduction to Sustainable Engineering", department: "Engineering" },
  { code: "BETCK205E", title: "Renewable Energy Sources", department: "Engineering" },
  { code: "BETCK205F", title: "Waste Management", department: "Engineering" },
  { code: "BETCK205G", title: "Emerging Applications of Biosensors", department: "Engineering" },
  { code: "BETCK205H", title: "Introduction to Internet of Things (IoT)", department: "Engineering" },
  { code: "BETCK205I", title: "Introduction to Cyber Security", department: "Engineering" },
  { code: "BETCK205J", title: "Introduction to Embedded System", department: "Engineering" },
  { code: "BPLCK205A", title: "Introduction to Web Programming", department: "Computer Science" },
  { code: "BPLCK205B", title: "Introduction to Python Programming", department: "Computer Science" },
  { code: "BPLCK205C", title: "Basics of Java Programming", department: "Computer Science" },
  { code: "BPLCK205D", title: "Introduction to C++ Programming", department: "Computer Science" },
  { code: "BENGK206", title: "Communicative English", department: "Humanities" },
  { code: "BPWSK206", title: "Professional Writing Skills in English", department: "Humanities" },
  { code: "BKSKK207", title: "Samskrutika Kannada", department: "Humanities" },
  { code: "BKBKK207", title: "Balake Kannada", department: "Humanities" },
  { code: "BICOK207", title: "Indian Constitution", department: "Humanities" },
  { code: "BIDTK258", title: "Innovation and Design Thinking", department: "Management" },
  { code: "BSFHK258", title: "Scientific Foundations of Health", department: "Science" },

  // III semester
  { code: "BCS301", title: "Mathematics for Computer Science", department: "Mathematics" },
  { code: "BCS302", title: "Digital Design & Computer Organization", department: "Computer Science" },
  { code: "BCS303", title: "Operating Systems", department: "Computer Science" },
  { code: "BCS304", title: "Data Structures and Applications", department: "Computer Science" },
  { code: "BCSL305", title: "Data Structures Lab", department: "Computer Science" },
  { code: "BCS306A", title: "Object Oriented Programming with Java", department: "Computer Science" },
  { code: "BCS306B", title: "Object Oriented Programming with C++", department: "Computer Science" },
  { code: "BSCK307", title: "Social Connect and Responsibility", department: "Management" },
  { code: "BCSL358A", title: "Data analytics with Excel", department: "Computer Science" },
  { code: "BCSL358B", title: "R Programming", department: "Computer Science" },
  { code: "BCSL358C", title: "Project Management with Git", department: "Computer Science" },
  { code: "BCSL358D", title: "Data Visualization with Python", department: "Computer Science" },

  // IV semester
  { code: "BCS401", title: "Analysis & Design of Algorithms", department: "Computer Science" },
  { code: "BCS402", title: "Microcontrollers", department: "Computer Science" },
  { code: "BCS403", title: "Database Management Systems", department: "Computer Science" },
  { code: "BCSL404", title: "Analysis & Design of Algorithms Lab", department: "Computer Science" },
  { code: "BCS405A", title: "Discrete Mathematical Structures", department: "Mathematics" },
  { code: "BCS405B", title: "Graph Theory", department: "Mathematics" },
  { code: "BCS405C", title: "Optimization Technique", department: "Mathematics" },
  { code: "BCS405D", title: "Linear Algebra", department: "Mathematics" },
  { code: "BCS456A", title: "Green IT and Sustainability", department: "Computer Science" },
  { code: "BCS456B", title: "Capacity Planning for IT", department: "Computer Science" },
  { code: "BCS456C", title: "UI/UX", department: "Computer Science" },
  { code: "BCSL456D", title: "Technical writing using LATEX", department: "Computer Science" },
  { code: "BBOC407", title: "Biology for Computer Engineers", department: "Science" },
  { code: "BUHK408", title: "Universal human values course", department: "Management" },

  // V semester
  { code: "BCS501", title: "Software Engineering & Project Management", department: "Computer Science" },
  { code: "BCS502", title: "Computer Networks", department: "Computer Science" },
  { code: "BCS503", title: "Theory of Computation", department: "Computer Science" },
  { code: "BCSL504", title: "Web Technology Lab", department: "Computer Science" },
  { code: "BCS515A", title: "Computer Graphics", department: "Computer Science" },
  { code: "BCS515B", title: "Artificial Intelligence", department: "Computer Science" },
  { code: "BCS515C", title: "Unix System Programming", department: "Computer Science" },
  { code: "BCS515D", title: "Distributed Systems", department: "Computer Science" },
  { code: "BCS586", title: "Mini Project", department: "Computer Science" },
  { code: "BRMK557", title: "Research Methodology and IPR", department: "Management" },
  { code: "BCS508", title: "Environmental Studies and E-waste Management", department: "Science" },

  // VI semester
  { code: "BCS601", title: "Cloud Computing (Open Stack /Google)", department: "Computer Science" },
  { code: "BCS602", title: "Machine Learning", department: "Computer Science" },
  { code: "BCS613A", title: "Blockchain Technology", department: "Computer Science" },
  { code: "BCS613B", title: "Computer Vision", department: "Computer Science" },
  { code: "BCS613C", title: "Compiler Design", department: "Computer Science" },
  { code: "BCS613D", title: "Advanced Java", department: "Computer Science" },
  { code: "BCS685", title: "Project Phase I", department: "Computer Science" },
  { code: "BCSL606", title: "Machine Learning lab", department: "Computer Science" },
  { code: "BCS654A", title: "Introduction to Data Structures", department: "Computer Science" },
  { code: "BCS654B", title: "Fundamentals of Operating Systems", department: "Computer Science" },
  { code: "BIS654C", title: "Mobile Application Development", department: "Computer Science" },
  { code: "BAI654D", title: "Introduction to Artificial Intelligence", department: "Computer Science" },
  { code: "BISL657A", title: "Tosca – Automated Software testing", department: "Computer Science" },
  { code: "BCSL657B", title: "React", department: "Computer Science" },
  { code: "BAIL657C", title: "Generative AI", department: "Computer Science" },
  { code: "BCSL657D", title: "Devops", department: "Computer Science" },
  { code: "BIKS609", title: "Indian Knowledge System", department: "Management" },

  // VII semester
  { code: "BCS701", title: "Internet of Things", department: "Computer Science" },
  { code: "BCS702", title: "Parallel Computing", department: "Computer Science" },
  { code: "BCS703", title: "Cryptography & Network Security", department: "Computer Science" },
  { code: "BCS714A", title: "Deep Learning", department: "Computer Science" },
  { code: "BCS714B", title: "Natural Language Processing", department: "Computer Science" },
  { code: "BCS714D", title: "Big Data Analytics", department: "Computer Science" },
  { code: "BAD714D", title: "Social Network Analysis", department: "Computer Science" },
  { code: "BCS755A", title: "Introduction to DBMS", department: "Computer Science" },
  { code: "BCS755B", title: "Introduction to Algorithms", department: "Computer Science" },
  { code: "BCS755C", title: "Software Engineering", department: "Computer Science" },
  { code: "BCS786", title: "Major Project Phase-II", department: "Computer Science" },

  // VIII semester
  { code: "BCS803", title: "Internship (Industry/Research)", department: "Computer Science" },
];
