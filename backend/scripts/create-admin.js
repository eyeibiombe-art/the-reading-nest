const readline = require("node:readline");
const bcrypt = require("bcryptjs");
const pool = require("../db");

function ask(question) {
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => prompt.question(question, answer => {
    prompt.close();
    resolve(answer.trim());
  }));
}

function askSecret(question) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    return Promise.reject(new Error("Run this command in an interactive terminal so passwords stay hidden."));
  }

  return new Promise((resolve, reject) => {
    const input = process.stdin;
    let value = "";
    let finished = false;
    const restore = () => {
      if (finished) return;
      finished = true;
      input.removeListener("data", onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write("\n");
    };
    const onData = chunk => {
      for (const character of chunk.toString("utf8")) {
        if (character === "\u0003") {
          restore();
          reject(new Error("Admin setup cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          restore();
          resolve(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }
        if (character >= " " && character !== "\u007f") {
          value += character;
          process.stdout.write("*");
        }
      }
    };

    process.stdout.write(question);
    input.setEncoding("utf8");
    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function main() {
  const name = await ask("Administrator name: ");
  const email = (await ask("Administrator email: ")).toLowerCase();
  const password = await askSecret("Password (12-72 UTF-8 bytes): ");
  const confirmPassword = await askSecret("Confirm password: ");

  if (!name || name.length > 150) throw new Error("Name must be between 1 and 150 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new Error("Enter a valid email address (maximum 254 characters).");
  }
  const passwordBytes = Buffer.byteLength(password, "utf8");
  if (passwordBytes < 12 || passwordBytes > 72) {
    throw new Error("Password must be between 12 and 72 UTF-8 bytes.");
  }
  if (password !== confirmPassword) throw new Error("The passwords do not match.");

  const [existingAdmins] = await pool.execute(
    "SELECT admin_id FROM admins WHERE email = ? LIMIT 1",
    [email],
  );
  if (existingAdmins.length > 0) throw new Error("An administrator with that email already exists.");

  const passwordHash = await bcrypt.hash(password, 12);
  await pool.execute(
    "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
    [name, email, passwordHash],
  );
  console.log("Administrator account created.");
}

main()
  .catch(error => {
    console.error(`Unable to create administrator: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
