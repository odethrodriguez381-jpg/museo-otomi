const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".site-nav__links");

menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("is-open", !isOpen);
});

navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
        menuToggle.setAttribute("aria-expanded", "false");
        navLinks.classList.remove("is-open");
    }
});

const imageDialog = document.querySelector(".image-dialog");
const dialogImage = imageDialog.querySelector("img");
const dialogCaption = imageDialog.querySelector("p");

document.querySelectorAll(".gallery-card__image").forEach((button) => {
    button.addEventListener("click", () => {
        const image = button.querySelector("img");
        dialogImage.src = button.dataset.image;
        dialogImage.alt = image.alt;
        dialogCaption.textContent = button.dataset.caption;
        imageDialog.showModal();
    });
});

imageDialog.querySelector(".image-dialog__close").addEventListener("click", () => {
    imageDialog.close();
});

imageDialog.addEventListener("click", (event) => {
    if (event.target === imageDialog) {
        imageDialog.close();
    }
});

const searchInput = document.querySelector("#glossary-search");
const glossaryItems = [...document.querySelectorAll("#glossary-list tr")];
const searchEmpty = document.querySelector("#search-empty");

searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    let visibleItems = 0;

    glossaryItems.forEach((item) => {
        const matches = item.dataset.search.toLocaleLowerCase("es").includes(query);
        item.hidden = !matches;
        visibleItems += Number(matches);
    });

    searchEmpty.hidden = visibleItems > 0;
});

const sections = document.querySelectorAll("main section[id]");
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            navLinks.querySelectorAll("a").forEach((link) => {
                if (link.getAttribute("href") === `#${entry.target.id}`) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        }
    });
}, { rootMargin: "-30% 0px -60% 0px" });

sections.forEach((section) => sectionObserver.observe(section));

const chartColors = ["#3f6b52", "#c36c4b", "#d6aa59"];
const donutCharts = [...document.querySelectorAll(".donut-chart")];

function drawDonut(canvas, selectedIndex = -1) {
    const values = JSON.parse(canvas.dataset.values);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    const context = canvas.getContext("2d");
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.34;
    let startAngle = -Math.PI / 2;

    values.forEach((item, index) => {
        const endAngle = startAngle + (item.value / 100) * Math.PI * 2;
        context.beginPath();
        context.arc(centerX, centerY, radius, startAngle, endAngle);
        context.strokeStyle = chartColors[index];
        context.lineWidth = 25;
        context.stroke();
        startAngle = endAngle;
    });

    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#264b3c";
    context.font = "700 20px Segoe UI, Arial, sans-serif";
    context.fillText(
        selectedIndex < 0 ? "100 %" : `${values[selectedIndex].value} %`,
        centerX,
        centerY - 5
    );
    context.fillStyle = "#647169";
    context.font = "12px Segoe UI, Arial, sans-serif";
    context.fillText(
        selectedIndex < 0 ? "respuestas" : values[selectedIndex].label,
        centerX,
        centerY + 16
    );
}

donutCharts.forEach((canvas) => {
    const values = JSON.parse(canvas.dataset.values);
    let selectedIndex = -1;

    drawDonut(canvas);

    canvas.addEventListener("pointermove", (event) => {
        const bounds = canvas.getBoundingClientRect();
        const x = event.clientX - bounds.left - bounds.width / 2;
        const y = event.clientY - bounds.top - bounds.height / 2;
        const radius = Math.min(bounds.width, bounds.height) * 0.34;
        const distance = Math.hypot(x, y);

        if (distance < radius - 14 || distance > radius + 14) {
            if (selectedIndex !== -1) {
                selectedIndex = -1;
                drawDonut(canvas);
            }
            return;
        }

        const angle = (Math.atan2(y, x) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
        const percentage = (angle / (Math.PI * 2)) * 100;
        let total = 0;
        const nextIndex = values.findIndex((item) => {
            total += item.value;
            return percentage < total;
        });

        if (nextIndex !== selectedIndex) {
            selectedIndex = nextIndex;
            drawDonut(canvas, selectedIndex);
        }
    });

    canvas.addEventListener("pointerleave", () => {
        selectedIndex = -1;
        drawDonut(canvas);
    });

    canvas.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
            return;
        }

        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        selectedIndex = selectedIndex < 0
            ? (direction === 1 ? 0 : values.length - 1)
            : (selectedIndex + direction + values.length) % values.length;
        drawDonut(canvas, selectedIndex);
    });

    canvas.addEventListener("blur", () => {
        selectedIndex = -1;
        drawDonut(canvas);
    });
});

window.addEventListener("resize", () => {
    donutCharts.forEach((canvas) => drawDonut(canvas));
});