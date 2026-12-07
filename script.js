(() => {
    "use strict";

    const weddingDate = new Date("2027-01-02T00:00:00+05:30");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const body = document.body;

    const welcomeScreen = document.getElementById("welcomeScreen");
    const enterButton = document.getElementById("enterButton");
    const introVideo = document.getElementById("introVideo");
    const videoStatus = document.getElementById("videoStatus");

    const menuButton = document.getElementById("menuButton");
    const mainNav = document.getElementById("mainNav");
    const progressBar = document.getElementById("progressBar");
    const heroVisual = document.getElementById("heroVisual");

    let isOpening = false;
    let isRevealed = false;
    let videoFailed = false;

    const videoSource = "Cloud_transition_revealing_weddi…_d4902e26.mp4";

    // Lock page scrolling while the invitation intro is visible.
    if (welcomeScreen && enterButton) {
        body.classList.add("is-locked");
        enterButton.disabled = true;
    }

    const revealWelcome = () => {
        if (!welcomeScreen || !enterButton || isOpening || isRevealed) {
            return;
        }

        isRevealed = true;
        welcomeScreen.classList.add("is-video-ended");
        window.setTimeout(() => {
            if (isOpening) return;
            welcomeScreen.classList.add("is-revealed");
            enterButton.disabled = false;
            if (videoStatus && !videoFailed) videoStatus.textContent = "";
        }, reducedMotion ? 0 : 2100);
    };

    const playIntroVideo = () => {
        if (!introVideo) {
            revealWelcome();
            return;
        }

        const playAttempt = introVideo.play();
        if (playAttempt && typeof playAttempt.catch === "function") {
            playAttempt.catch(() => {
                if (videoStatus) {
                    videoStatus.textContent = "Tap to continue to the invitation";
                }
                window.setTimeout(revealWelcome, 700);
            });
        }
    };

    const handleVideoError = () => {
        videoFailed = true;
        if (videoStatus) {
            videoStatus.textContent = "Video preview unavailable — tap to continue";
        }
        welcomeScreen?.classList.add("video-fallback");
        window.setTimeout(revealWelcome, 700);
    };

    if (reducedMotion) {
        revealWelcome();
    } else if (introVideo) {
        introVideo.addEventListener("ended", revealWelcome, { once: true });
        introVideo.addEventListener("canplay", playIntroVideo, { once: true });
        introVideo.addEventListener("error", handleVideoError, { once: true });
        introVideo.addEventListener("playing", () => {
            if (videoStatus) videoStatus.textContent = "";
        }, { once: true });
        introVideo.src = videoSource;
        introVideo.load();
    } else {
        revealWelcome();
    }

    // Called when the invitation opening animation finishes.
    const finishOpening = () => {
        if (!welcomeScreen || welcomeScreen.dataset.finished === "true") {
            return;
        }

        welcomeScreen.dataset.finished = "true";
        welcomeScreen.classList.add("is-hidden");
        body.classList.add("is-invitation-opened");
        body.classList.remove("is-locked");

        window.setTimeout(() => {
            welcomeScreen.remove();
        }, 900);
    };

    const openInvitation = () => {
        if (isOpening || !isRevealed || !welcomeScreen || !enterButton) {
            return;
        }

        isOpening = true;
        enterButton.disabled = true;
        enterButton.setAttribute("aria-label", "Opening wedding invitation");
        welcomeScreen.classList.add("is-opening");

        window.setTimeout(finishOpening, reducedMotion ? 0 : 1700);
    };

    enterButton?.addEventListener("click", openInvitation);

    // --------------------------------------------------
    // MOBILE NAVIGATION
    // --------------------------------------------------

    menuButton?.addEventListener("click", () => {
        const isOpen = mainNav?.classList.toggle("is-open") ?? false;

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    mainNav?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("is-open");

            menuButton?.setAttribute(
                "aria-expanded",
                "false"
            );
        });
    });

    // --------------------------------------------------
    // SCROLL PROGRESS BAR
    // --------------------------------------------------

    const updateProgress = () => {
        if (!progressBar) {
            return;
        }

        const scrollable =
            document.documentElement.scrollHeight - window.innerHeight;

        const progress =
            scrollable > 0
                ? (window.scrollY / scrollable) * 100
                : 0;

        progressBar.style.width = `${progress}%`;
    };

    window.addEventListener("scroll", updateProgress, {
        passive: true
    });

    window.addEventListener("resize", updateProgress, {
        passive: true
    });

    updateProgress();

    // --------------------------------------------------
    // WEDDING COUNTDOWN
    // --------------------------------------------------

    const countdownUnits = {
        days: document.querySelector('[data-unit="days"]'),
        hours: document.querySelector('[data-unit="hours"]'),
        minutes: document.querySelector('[data-unit="minutes"]'),
        seconds: document.querySelector('[data-unit="seconds"]')
    };

    const updateCountdown = () => {
        if (
            !countdownUnits.days ||
            !countdownUnits.hours ||
            !countdownUnits.minutes ||
            !countdownUnits.seconds
        ) {
            return;
        }

        const distance = Math.max(
            0,
            weddingDate.getTime() - Date.now()
        );

        const seconds = Math.floor(distance / 1000);

        const values = {
            days: String(
                Math.floor(seconds / 86400)
            ).padStart(3, "0"),

            hours: String(
                Math.floor((seconds % 86400) / 3600)
            ).padStart(2, "0"),

            minutes: String(
                Math.floor((seconds % 3600) / 60)
            ).padStart(2, "0"),

            seconds: String(
                seconds % 60
            ).padStart(2, "0")
        };

        Object.entries(values).forEach(([unit, value]) => {
            countdownUnits[unit].textContent = value;
        });
    };

    updateCountdown();

    const countdownTimer = window.setInterval(
        updateCountdown,
        1000
    );

    // --------------------------------------------------
    // SCROLL REVEAL ANIMATIONS
    // --------------------------------------------------

    const reveals = document.querySelectorAll(".reveal");

    if (
        "IntersectionObserver" in window &&
        !reducedMotion
    ) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    entry.target.classList.add("is-visible");

                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        reveals.forEach((element) => {
            revealObserver.observe(element);
        });
    } else {
        reveals.forEach((element) => {
            element.classList.add("is-visible");
        });
    }

    // --------------------------------------------------
    // HERO IMAGE POINTER TILT
    // Desktop devices only.
    // --------------------------------------------------

    if (
        heroVisual &&
        !reducedMotion &&
        window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches
    ) {
        heroVisual.addEventListener("pointermove", (event) => {
            const bounds = heroVisual.getBoundingClientRect();

            const x =
                (event.clientX - bounds.left) / bounds.width - 0.5;

            const y =
                (event.clientY - bounds.top) / bounds.height - 0.5;

            heroVisual.style.setProperty(
                "--tilt-x",
                `${x * 3.5}deg`
            );

            heroVisual.style.setProperty(
                "--tilt-y",
                `${y * -3.5}deg`
            );
        });

        heroVisual.addEventListener("pointerleave", () => {
            heroVisual.style.setProperty("--tilt-x", "0deg");
            heroVisual.style.setProperty("--tilt-y", "0deg");
        });
    }

    // --------------------------------------------------
    // ANIMATED STARFIELD
    // --------------------------------------------------

    const canvas = document.getElementById("starfield");
    const context = canvas?.getContext("2d");

    const stars = [];

    let animationFrame;

    if (canvas && context) {

        // Resize canvas according to device pixel ratio.
        const resizeCanvas = () => {
            const ratio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            canvas.width = window.innerWidth * ratio;
            canvas.height = window.innerHeight * ratio;

            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;

            context.setTransform(
                ratio,
                0,
                0,
                ratio,
                0,
                0
            );
        };

        // Generate stars.
        const createStars = () => {
            stars.length = 0;

            const count = Math.min(
                85,
                Math.max(
                    30,
                    Math.floor(window.innerWidth / 13)
                )
            );

            for (let index = 0; index < count; index += 1) {
                stars.push({
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    radius: Math.random() * 1.1 + 0.2,
                    alpha: Math.random() * 0.42 + 0.12,
                    drift: (Math.random() - 0.5) * 0.075,
                    phase: Math.random() * Math.PI * 2
                });
            }
        };

        // Draw and animate stars.
        const drawStars = (time = 0) => {
            context.clearRect(
                0,
                0,
                window.innerWidth,
                window.innerHeight
            );

            stars.forEach((star) => {
                const pulse =
                    star.alpha +
                    Math.sin(
                        time * 0.001 + star.phase
                    ) * 0.12;

                star.x += star.drift;

                if (star.x < -5) {
                    star.x = window.innerWidth + 5;
                }

                if (star.x > window.innerWidth + 5) {
                    star.x = -5;
                }

                context.beginPath();

                context.arc(
                    star.x,
                    star.y,
                    star.radius,
                    0,
                    Math.PI * 2
                );

                context.fillStyle =
                    `rgba(234, 208, 155, ${Math.max(0.04, pulse)})`;

                context.fill();
            });

            if (!reducedMotion) {
                animationFrame = requestAnimationFrame(drawStars);
            }
        };

        resizeCanvas();
        createStars();
        drawStars();

        window.addEventListener("resize", () => {
            resizeCanvas();
            createStars();
        });
    }

    // --------------------------------------------------
    // CLEANUP
    // --------------------------------------------------

    window.addEventListener("pagehide", () => {
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }

        window.clearInterval(countdownTimer);
    });

})();