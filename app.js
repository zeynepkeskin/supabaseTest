import { createClient } from "https://esm.sh/@supabase/supabase-js";

const supabaseUrl = "https://pnfanbjsxawlbpyelaah.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBuZmFuYmpzeGF3bGJweWVsYWFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0MTkyNTAsImV4cCI6MjA5ODk5NTI1MH0.NSVAaK9tQQFZ14SbnjX10Jz7e1v9cD1-oTTokG_Q0Zw";

const supabaseClient = createClient(supabaseUrl, supabaseKey);
const supabase = supabaseClient;

const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const welcome = document.getElementById("welcome");

const setWelcome = (user) => {
  welcome.innerText = user ? "Welcome back " + user.email : "";
};

signupBtn.addEventListener("click", async () => {
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;
  const { error } = await supabaseClient.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.error("Signup failed:", error);
    alert(error.message);
  } else {
    alert("User registered successfully!");
  }
});

loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error("Login failed:", error);
    alert(error.message);
  } else {
    setWelcome(data.user);
  }
});

logoutBtn.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    console.error("Logout failed:", error);
    alert(error.message);
  } else {
    setWelcome(null);
  }
});

const { data, error } = await supabaseClient.auth.getSession();

if (error) {
  console.error("Session check failed:", error);
} else {
  setWelcome(data.session?.user);
}

const taskTitle = document.getElementById("taskTitle");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const renderTasks = (tasks) => {
  taskList.innerHTML = "";

  tasks.forEach((task) => {
    const item = document.createElement("li");
    const title = document.createElement("span");
    const toggleBtn = document.createElement("button");
    const deleteBtn = document.createElement("button");

    title.textContent = `${task.title} - ${
      task.completed ? "Completed" : "Not completed"
    } `;

    toggleBtn.textContent = "Toggle";
    toggleBtn.addEventListener("click", () => toggleTask(task));

    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    item.append(title, toggleBtn, deleteBtn);
    taskList.appendChild(item);
  });
};

const fetchTasks = async () => {
  // Read all rows from the Tasks table.
  const { data, error } = await supabase
    .from("Tasks")
    .select("*")
    .order("title");

  if (error) {
    console.error("Could not fetch tasks:", error);
    alert(error.message);
    return;
  }

  renderTasks(data);
};

const addTask = async () => {
  const title = taskTitle.value.trim();

  if (!title) {
    return;
  }

  // Insert a new task row with completed set to false.
  const { error } = await supabase.from("Tasks").insert({
    title,
    completed: false,
  });

  if (error) {
    console.error("Could not add task:", error);
    alert(error.message);
    return;
  }

  taskTitle.value = "";
  await fetchTasks();
};

const toggleTask = async (task) => {
  // Update the selected task row by id and flip its completed value.
  const { error } = await supabase
    .from("Tasks")
    .update({ completed: !task.completed })
    .eq("id", task.id);

  if (error) {
    console.error("Could not toggle task:", error);
    alert(error.message);
    return;
  }

  await fetchTasks();
};

const deleteTask = async (id) => {
  // Delete the selected task row by id.
  const { error } = await supabase.from("Tasks").delete().eq("id", id);

  if (error) {
    console.error("Could not delete task:", error);
    alert(error.message);
    return;
  }

  await fetchTasks();
};

addTaskBtn.addEventListener("click", addTask);

await fetchTasks();
