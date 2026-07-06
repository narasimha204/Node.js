import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const filePath = path.join("reports", "employees.txt");

await fs.mkdir("reports", { recursive: true });

const server = http.createServer(async (req, res) => {
  if (req.url === "/") {
    res.setHeader("Content-Type", "text/plain");
    res.end("Welcome to Employee Management System");

  } else if (req.url === "/add" && req.method === "GET") {
    res.setHeader("Content-Type", "text/html");
    res.end(`
      <h2>Add Employee</h2>
      <form method="POST" action="/add">
        <label> REF-ID: <input name="id" required /></label><br/><br/>
        <label>Name: <input name="name" required /></label><br/><br/>
        <label>Department: <input name="department" required /></label><br/><br/>
        <button type="submit">Add Employee</button>
      </form>
    `);

  } else if (req.url === "/add" && req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const params = new URLSearchParams(body);
    const emp = {
      id: params.get("id"),
      name: params.get("name"),
      department: params.get("department"),
    };
    const entry = `ID : ${emp.id}\nName : ${emp.name}\nDepartment : ${emp.department}\n\n`;
    await fs.appendFile(filePath, entry, "utf8");
    res.setHeader("Content-Type", "text/plain");
    res.end("Employee Added Successfully");

  } else if (req.url === "/employees") {
    res.setHeader("Content-Type", "text/plain");
    try {
      const data = await fs.readFile(filePath, "utf-8");
      res.end(data || "No employees found.");
    } catch (err) {
      if (err.code === "ENOENT") res.end("No employees found.");
      else throw err;
    }

  } else if (req.url === "/system") {
    res.setHeader("Content-Type", "text/plain");
    res.end(
      `Operating System : ${os.platform()}\n\nArchitecture : ${os.arch()}\n\nHome Directory : ${os.homedir()}\n\nTotal Memory : ${os.totalmem()}\n\nFree Memory : ${os.freemem()}`
    );

  } else {
    res.writeHead(404);
    res.end("404 Page Not Found");
  }
});

server.listen(3005, () => console.log("Server running at http://localhost:3005"));
