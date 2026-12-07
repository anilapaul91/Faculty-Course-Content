/* Site-wide settings. Edit this file to change faculty details, colours or navigation. */
window.PORTAL = {
  site: { title: "Anila Paul | Academic Resource Portal", academicYear: "2026–2027" },
  institution: {
    name: "Viswajyothi College of Engineering and Technology", short: "VJCET",
    department: "Computer Science and Engineering", website: "https://vjcet.org/",
    logo: "assets/college-logo.png"
  },
  faculty: {
    name: "Anila Paul", designation: "Assistant Professor", qualification: "M.Tech",
    experience: "7 Years", email: "anilapaul@vjcet.org", phone: "8086005298",
    photo: "assets/faculty-photo.jpg",
    about: "Anila Paul is an Assistant Professor in the Department of Computer Science and Engineering at Viswajyothi College of Engineering and Technology. She holds an M.Tech degree and has seven years of teaching experience. Her academic interests include Artificial Intelligence, Machine Learning, Data Science and emerging technologies. She is actively involved in student mentoring, academic coordination, curriculum development and faculty development activities.",
    welcomeTitle: "Welcome to my Academic Resource Portal!",
    welcome: "Explore subject-wise learning materials, lecture notes, presentations, assignments, practical resources and reference materials. Learn, practise and strengthen your technical knowledge through organized academic resources.",
    expertise: ["Artificial Intelligence and Machine Learning","Python Programming","Database Management Systems","MongoDB and NoSQL Databases","Data Science and Analytics","Programming and Software Development"],
    research: ["Artificial Intelligence","Machine Learning and Deep Learning","AI-driven Cybersecurity","Data Analytics","Intelligent Computing Systems"]
  },
  theme: { navy: "#142B4A", white: "#FFFFFF", teal: "#00A6A6" },
  nav: [
    { label: "Home", href: "index.html", key: "home" },
    { label: "Subjects", href: "subjects.html", key: "subjects" },
    { label: "Academic Resources", href: "resources.html", key: "resources" },
    { label: "Archive", href: "archive.html", key: "archive" },
    { label: "About Me", href: "profile.html", key: "profile" },
    { label: "Contact", href: "profile.html#contact", key: "contact" }
  ]
};
