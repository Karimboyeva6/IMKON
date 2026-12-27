
// ===================================
// 1. MAQSADLAR BO'LIMI
// ===================================

const goalForm = document.getElementById("goalForm");
const goalInput = document.getElementById("goalInput");
const goalList = document.getElementById("goalList");

let goals = JSON.parse(localStorage.getItem("imkonGoals")) || [];

function saveGoals() {
    localStorage.setItem("imkonGoals", JSON.stringify(goals));
}

function showGoals() {
    goalList.innerHTML = "";

    goals.forEach(function(goal) {
        const li = document.createElement("li");
        li.className = "goal-item";

        if (goal.completed) {
            li.classList.add("completed");
        }

        const text = document.createElement("span");
        text.textContent = goal.text;

        const checkButton = document.createElement("button");
        checkButton.textContent = goal.completed ? "✓" : "Bajarildi";
        checkButton.className = "goal-check";

        checkButton.addEventListener("click", function() {
            goal.completed = !goal.completed;
            saveGoals();
            showGoals();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "O‘chirish";
        deleteButton.className = "goal-delete";

        deleteButton.addEventListener("click", function() {
            goals = goals.filter(function(item) {
                return item.id !== goal.id;
            });

            saveGoals();
            showGoals();
        });

        li.appendChild(text);
        li.appendChild(checkButton);
        li.appendChild(deleteButton);

        goalList.appendChild(li);
    });
}

goalForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const goalText = goalInput.value.trim();

    if (goalText === "") {
        return;
    }

    const newGoal = {
        id: Date.now(),
        text: goalText,
        completed: false
    };

    goals.push(newGoal);

    saveGoals();
    showGoals();

    goalInput.value = "";
});

showGoals();


// ===================================
// 2. SHAXSIY PROFIL
// ===================================

const profileForm = document.getElementById("profileForm");

const profileName = document.getElementById("profileName");
const profileInterest = document.getElementById("profileInterest");
const profileLearning = document.getElementById("profileLearning");
const profileResult = document.getElementById("profileResult");

function showProfile() {
    const savedProfile = JSON.parse(localStorage.getItem("imkonProfile"));

    if (savedProfile) {
        profileName.value = savedProfile.name;
        profileInterest.value = savedProfile.interest;
        profileLearning.value = savedProfile.learning;

        profileResult.textContent =
            "Salom, " + savedProfile.name +
            "! Profilingiz saqlangan.";
    }
}

profileForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const profile = {
        name: profileName.value.trim(),
        interest: profileInterest.value.trim(),
        learning: profileLearning.value.trim()
    };

    localStorage.setItem("imkonProfile", JSON.stringify(profile));

    profileResult.textContent =
        "Rahmat, " + profile.name +
        "! Profilingiz muvaffaqiyatli saqlandi.";
});

showProfile();


// ===================================
// 3. YANGILIKLARGA OBUNA
// ===================================

const newsletterForm = document.getElementById("newsletterForm");

newsletterForm.addEventListener("submit", function(event) {
    event.preventDefault();

    alert("Rahmat! Obuna formasi qabul qilindi.");

    newsletterForm.reset();
});


// ===================================
// IMKON SAYTI TAYYOR
// ===================================

console.log("IMKON sayti ishga tushdi!");
// QIDIRUV FUNKSIYASI
const searchInput = document.getElementById("searchInput");
const cards = document.querySelectorAll(".info-card");
searchInput.addEventListener("input", function() {
    const searchText = searchInput.value.toLowerCase().trim().replace(/[’‘'`]/g, "");

    cards.forEach(function(card) {
        const cardText = card.textContent.toLowerCase().replace(/[’‘'`]/g, "");

        if (cardText.includes(searchText)) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
});


// HAMJAMIYAT POSTLARI

const postForm = document.getElementById("postForm");
const postName = document.getElementById("postName");
const postText = document.getElementById("postText");
const postsList = document.getElementById("postsList");

let communityPosts = JSON.parse(localStorage.getItem("communityPosts")) || [];

function showPosts() {
    postsList.innerHTML = "";

    communityPosts.forEach(function(post) {
        const postCard = document.createElement("div");
        postCard.className = "community-post";

        const name = document.createElement("h3");
        name.textContent = post.name;

        const message = document.createElement("p");
        message.textContent = post.text;

        postCard.append(name, message);
        postsList.appendChild(postCard);
    });
}

postForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newPost = {
        name: postName.value.trim(),
        text: postText.value.trim()
    };

    if (!newPost.name || !newPost.text) return;

    communityPosts.push(newPost);

    localStorage.setItem(
        "communityPosts",
        JSON.stringify(communityPosts)
    );

    postForm.reset();
    showPosts();
});

showPosts();
// LOYIHALARNI SAQLASH

const projectForm = document.getElementById("projectForm");
const projectName = document.getElementById("projectName");
const projectDescription = document.getElementById("projectDescription");
const projectList = document.getElementById("projectList");

let projects = JSON.parse(localStorage.getItem("imkonProjects")) || [];

function showProjects() {
    projectList.innerHTML = "";

    projects.forEach(function(project) {
        const card = document.createElement("div");
        card.className = "community-post";

        const title = document.createElement("h3");
        title.textContent = project.name;

        const description = document.createElement("p");
        description.textContent = project.description;

        card.append(title, description);

        if (project.files && project.fileIds) {
            project.fileIds.forEach(function(id, index) {
                const button = document.createElement("button");
                button.textContent = "⬇ " + project.files[index] + " — Yuklab olish";

                button.onclick = async function() {
                    const db = await openImkonDB();
                    const transaction = db.transaction("files", "readonly");
                    const request = transaction.objectStore("files").get(id);

                    request.onsuccess = function() {
                        if (!request.result) return;

                        const url = URL.createObjectURL(request.result.data);
                        const link = document.createElement("a");

                        link.href = url;
                        link.download = request.result.name;
                        link.click();

                        URL.revokeObjectURL(url);
                    };
                };

                card.appendChild(button);
            });
        }

        projectList.appendChild(card);
    });
}

projectForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const files = Array.from(document.getElementById("projectFiles").files);

    const newProject = {
        name: projectName.value.trim(),
        description: projectDescription.value.trim()
    };

    if (!newProject.name || !newProject.description) return;

    try {
        const fileIds = await saveImkonFiles(files);

        newProject.files = files.map(file => file.name);
        newProject.fileIds = fileIds;

        projects.push(newProject);

        localStorage.setItem("imkonProjects", JSON.stringify(projects));

        projectForm.reset();
        showProjects();

    } catch (error) {
        alert("Fayllarni saqlashda xatolik yuz berdi.");
        console.error(error);
    }
});
showProjects();
// SHAXSIY RIVOJLANISH KARTOCHKALARI

function openDevelopment(type) {
    const contents = {
        goals: {
            title: "🎯 Maqsad qo‘yish",
            text: "SMART usuli orqali maqsad qo‘ying:\n\n1. Aniq maqsad belgilang.\n2. Natijani o‘lchash imkonini yarating.\n3. Erishish mumkin bo‘lgan maqsad tanlang.\n4. Maqsadingizni o‘zingiz uchun muhim qiling.\n5. Muddat belgilang.\n\nKichik qadamlardan boshlang va natijalarni kuzatib boring."
        },
        reading: {
            title: "📖 Mutolaa",
            text: "Har kuni kitob o‘qishga vaqt ajrating. O‘qiganlaringizdan xulosa chiqaring va yangi bilimlarni hayotda qo‘llang."
        },
                skills: {
            title: "🌱 Yangi ko‘nikmalar",
            text: "Dasturlash, xorijiy tillar, dizayn va boshqa ko‘nikmalarni o‘rganing."
        },
        ideas: {
            title: "💡 Yangi g‘oyalar",
            text: "Yangi g‘oyalaringizni yozib boring va ularni rivojlantiring."
        },
        creative: {
            title: "🎨 Ijodiy ishlar",
            text: "Ijodiy ishlaringizni namoyish qiling."
        },
        personalProjects: {
            title: "🚀 Shaxsiy loyihalar",
            text: "Loyihalaringizni rejalashtiring va natijangizni namoyish qiling."
        }
    };
    const selected = contents[type];

    if (!selected) return;

    document.getElementById("developmentTitle").textContent = selected.title;
    document.getElementById("developmentText").textContent = selected.text;

   document.getElementById("readingTools").style.display =
    type === "reading" ? "block" : "none";

document.getElementById("developmentModal").style.display = "flex";
}

function closeDevelopment() {
    document.getElementById("developmentModal").style.display = "none";
}
// MUTOLAA — KITOBLAR RO‘YXATI
const readingForm = document.getElementById("readingForm");
const bookName = document.getElementById("bookName");
const readingList = document.getElementById("readingList");

let readingBooks = JSON.parse(localStorage.getItem("readingBooks")) || [];

function showBooks() {
    readingList.innerHTML = "";

    readingBooks.forEach(function(book, index) {
        const item = document.createElement("div");

        const title = document.createElement("span");
        title.textContent = book.name;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = book.read;

        checkbox.addEventListener("change", function() {
            readingBooks[index].read = checkbox.checked;
            localStorage.setItem(
                "readingBooks",
                JSON.stringify(readingBooks)
            );
            showBooks();
        });

        const label = document.createElement("label");
        label.append(checkbox, " O‘qildi");
        const deleteButton = document.createElement("button");
deleteButton.textContent = "O‘chirish";

deleteButton.addEventListener("click", function() {
    readingBooks.splice(index, 1);
    localStorage.setItem("readingBooks", JSON.stringify(readingBooks));
    showBooks();
});

item.appendChild(deleteButton);

        item.append(title, label);
        readingList.appendChild(item);
    });
}

readingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = bookName.value.trim();

    if (!name) return;

    readingBooks.push({
        name: name,
        read: false
    });

    localStorage.setItem("readingBooks", JSON.stringify(readingBooks));

    readingForm.reset();
    showBooks();
});

showBooks();
// YANGI G'OYALARNI SAQLASH
const ideaForm = document.getElementById("ideaForm");
const ideaName = document.getElementById("ideaName");
const ideaDescription = document.getElementById("ideaDescription");
const ideaList = document.getElementById("ideaList");

let ideas = JSON.parse(localStorage.getItem("imkonIdeas")) || [];

function showIdeas() {
    ideaList.innerHTML = "";

    ideas.forEach(function(idea) {
        const card = document.createElement("div");
        card.className = "community-post";

        const title = document.createElement("h3");
        title.textContent = idea.name;

        const description = document.createElement("p");
        description.textContent = idea.description;
        if (idea.files && idea.fileIds) {
    idea.fileIds.forEach(function(id, index) {
        const link = document.createElement("button");
        link.textContent = "📎 " + idea.files[index] + " — Yuklab olish";

        link.onclick = async function() {
            const db = await openImkonDB();
            const transaction = db.transaction("files", "readonly");
            const request = transaction.objectStore("files").get(id);

            request.onsuccess = function() {
                if (!request.result) return;

                const url = URL.createObjectURL(request.result.data);
                const downloadLink = document.createElement("a");
                downloadLink.href = url;
                downloadLink.download = request.result.name;
                downloadLink.click();

                URL.revokeObjectURL(url);
            };
        };

        card.appendChild(link);
    });
}

        card.append(title, description);
        ideaList.appendChild(card);
    });
}
const ideaFiles = document.getElementById("ideaFiles");


ideaForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const files = Array.from(ideaFiles.files);

    try {
        const fileIds = await saveImkonFiles(files);

        ideas.push({
            name: ideaName.value.trim(),
            description: ideaDescription.value.trim(),
            files: files.map(file => file.name),
            fileIds: fileIds
        });

        localStorage.setItem("imkonIdeas", JSON.stringify(ideas));

        ideaForm.reset();
        showIdeas();

    } catch (error) {
        alert("Fayllarni saqlashda xatolik yuz berdi.");
        console.error(error);
    }

});


// IJODIY ISHLARNI SAQLASH
const creativeForm = document.getElementById("creativeForm");
const creativeName = document.getElementById("creativeName");
const creativeDescription = document.getElementById("creativeDescription");
const creativeList = document.getElementById("creativeList");

let creativeWorks = JSON.parse(localStorage.getItem("imkonCreative")) || [];

function showCreativeWorks() {
    creativeList.innerHTML = "";

    creativeWorks.forEach(function(work) {
        const card = document.createElement("div");
        card.className = "community-post";

        const title = document.createElement("h3");
        title.textContent = work.name;

        const description = document.createElement("p");
        description.textContent = work.description;

        card.append(title, description);

        if (work.fileIds) {
            work.fileIds.forEach(function(id, index) {
                const button = document.createElement("button");
                button.textContent = "⬇ " + work.files[index] + " — Yuklab olish";

                button.onclick = async function() {
                    const db = await openImkonDB();
                    const transaction = db.transaction("files", "readonly");
                    const request = transaction.objectStore("files").get(id);

                    request.onsuccess = function() {
                        if (!request.result) return;

                        const url = URL.createObjectURL(request.result.data);
                        const link = document.createElement("a");
                        link.href = url;
                        link.download = request.result.name;
                        link.click();

                        URL.revokeObjectURL(url);
                    };
                };

                card.appendChild(button);
            });
        }

        creativeList.appendChild(card);
    });
}

creativeForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const files = Array.from(creativeFiles.files);

    try {
        const fileIds = await saveImkonFiles(files);

        creativeWorks.push({
            name: creativeName.value.trim(),
            description: creativeDescription.value.trim(),
            files: files.map(file => file.name),
            fileIds: fileIds
        });

        localStorage.setItem("imkonCreative", JSON.stringify(creativeWorks));

        creativeForm.reset();
        showCreativeWorks();

    } catch (error) {
        alert("Faylni saqlashda xatolik!");
        console.error(error);
    }
});

showCreativeWorks();
// FAYLLARNI SAQLASH BAZASI
function openImkonDB() {
    return new Promise(function(resolve, reject) {
        const request = indexedDB.open("IMKON_Database", 1);

        request.onupgradeneeded = function(event) {
            const db = event.target.result;

            if (!db.objectStoreNames.contains("files")) {
                db.createObjectStore("files", {
                    keyPath: "id",
                    autoIncrement: true
                });
            }
        };

        request.onsuccess = function() {
            resolve(request.result);
        };

        request.onerror = function() {
            reject(request.error);
        };
    });
}

// FAYLLARNI BAZAGA SAQLASH
async function saveImkonFiles(fileList) {
    const db = await openImkonDB();

    const transaction = db.transaction("files", "readwrite");
    const store = transaction.objectStore("files");

    const fileIds = [];

    for (const file of fileList) {
        const id = await new Promise(function(resolve, reject) {
            const request = store.add({
                name: file.name,
                type: file.type,
                data: file
            });

            request.onsuccess = function() {
                resolve(request.result);
            };

            request.onerror = function() {
                reject(request.error);
            };
        });

        fileIds.push(id);
    }

    return fileIds;
}