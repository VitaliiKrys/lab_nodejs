const { createServer } = require("node:http");

let STUDENTS = [
  { id: 1, name: "Ivan", grades: [5, 4, 5], course: 2 },
  { id: 2, name: "Maria", grades: [4, 5, 4], course: 1 },
  { id: 3, name: "Petro", grades: [3, 4, 3], course: 2 }
];

const PORT = process.env.PORT || 3000;
const HOSTNAME = process.env.HOSTNAME || "localhost";

const server = createServer((req, res) => {

  const method = req.method;
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  res.setHeader("Content-Type", "application/json; charset=utf-8");

  // GET
  if (method === "GET" && pathname === "/students") {

    const course = parsedUrl.searchParams.get("course");

    let results = [...STUDENTS];

    if (course) {
      results = results.filter(
        student => student.course === Number(course)
      );
    }

    res.statusCode = 200;
    return res.end(JSON.stringify({
      count: results.length,
      students: results
    }));
  }
  
  // POST
  if (method === "POST" && pathname === "/students") {

    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {

      try {

        const data = JSON.parse(body);

        if (!data.name || !data.course || !Array.isArray(data.grades)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({
            error: "name, course and grades[] required"
          }));
        }

        const lastId = STUDENTS.length > 0 ? STUDENTS[STUDENTS.length - 1].id : 0;
        const newId = lastId + 1;

        const newStudent = {
          id: newId,
          name: data.name,
          grades: data.grades,
          course: data.course
        };

        STUDENTS.push(newStudent);

        res.statusCode = 201;
        res.end(JSON.stringify({
          message: "Student added",
          student: newStudent
        }));

      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }

    });

    return;
  }

  // PATCH
  if (method === "PATCH" && pathname.startsWith("/students/")) {

    const id = parseInt(pathname.split("/")[2]);

    let body = "";

    req.on("data", chunk => body += chunk);

    req.on("end", () => {

      const index = STUDENTS.findIndex(s => s.id === id);

      if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: "Student not found" }));
      }

      const updates = JSON.parse(body);

      if (updates.id) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Cannot change id" }));
      }

      STUDENTS[index] = {
        ...STUDENTS[index],
        ...updates
      };

      res.statusCode = 200;
      res.end(JSON.stringify({
        message: "Student updated",
        student: STUDENTS[index]
      }));

    });

    return;
  }

  //  DELETE
  if (method === "DELETE" && pathname.startsWith("/students/")) {

    const id = parseInt(pathname.split("/")[2]);

    const originalLength = STUDENTS.length;

    STUDENTS = STUDENTS.filter(student => student.id !== id);

    if (STUDENTS.length < originalLength) {

      res.statusCode = 200;
      res.end(JSON.stringify({
        message: "Student expelled"
      }));

    } else {

      res.statusCode = 404;
      res.end(JSON.stringify({
        error: "Student not found"
      }));

    }

    return;
  }

  // 404
  res.statusCode = 404;
  res.end(JSON.stringify({ error: "Route not found" }));

});

server.listen(PORT, HOSTNAME, () => {
  console.log(`Server running at http://${HOSTNAME}:${PORT}`);
});