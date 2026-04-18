const App = {
    init() {
        this.cacheDOM();
        this.setupMedia();
        this.setupVolumeControl();
        this.startSequence();
        this.listenFiveMEvents();
    },

    cacheDOM() {
        this.video = document.getElementById('bg-video');
        this.music = document.getElementById('bg-music');
        this.volSlider = document.getElementById('volume-slider');
        this.volIndicator = document.getElementById('value-indicator');
        this.introWrapper = document.getElementById('intro-wrapper');
        this.brand = document.getElementById('brand-sequence');
        this.logo = document.querySelector('.server-logo');
        this.title = document.querySelector('.server-title');
        this.bars = document.querySelectorAll('.cinematic-bar');
        this.overlay = document.querySelector('.video-overlay');
        this.volWrapper = document.getElementById('vol-wrapper');
    },

    setupMedia() {
        document.getElementById('bg-video-source').src = Config.videoUrl;
        if (this.video) this.video.load();
        
        document.getElementById('bg-music-source').src = Config.musicUrl;
        if (this.music) {
            this.music.load();
            this.music.volume = Config.musicVolume;
        }
        
        document.getElementById('server-logo-img').src = Config.logoUrl;
        document.getElementById('static-welcome').textContent = Config.staticWelcomeText;
        document.getElementById('server-description').textContent = Config.descriptionText;

        // Auto-play workaround for browsers/FiveM CEF
        const enableAudio = () => {
            if (this.music && this.music.paused) {
                this.music.play().catch(() => {});
                window.removeEventListener('pointerdown', enableAudio);
                window.removeEventListener('keydown', enableAudio);
            }
        };
        window.addEventListener('pointerdown', enableAudio);
        window.addEventListener('keydown', enableAudio);
    },

    setupVolumeControl() {
        if (!this.volSlider || !this.music) return;
        
        const initialVol = Math.round(Config.musicVolume * 100);
        this.volSlider.value = initialVol;
        if (this.volIndicator) this.volIndicator.textContent = initialVol;

        this.volSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            this.music.volume = val / 100;
            if (this.volIndicator) this.volIndicator.textContent = val;
        });
    },

    async startSequence() {
        // Run Text Flipper loop asynchronously
        this.runTextFlipper();

        // 1. Wait for Intro Duration
        await new Promise(r => setTimeout(r, Config.introDuration));

        // 2. Wipe intro text
        if (this.introWrapper) this.introWrapper.classList.add('erased');

        // 3. Show logo
        if (this.brand) this.brand.style.display = 'flex';
        if (this.logo) this.logo.classList.add('animate');

        // Cleanup intro DOM
        setTimeout(() => {
            if (this.introWrapper) this.introWrapper.style.display = 'none';
        }, 4500);

        // 4. Reveal title with glitch effect
        await new Promise(r => setTimeout(r, 2500));
        await this.runTitleEncryption(Config.serverTitle);

        // 5. Start movie mode
        await new Promise(r => setTimeout(r, 800));
        this.triggerMovieMode();
    },

    runTextFlipper() {
        const container = document.getElementById('flip-text');
        if (!container || !Config.flipTexts || Config.flipTexts.length === 0) return;

        let currentIndex = 0;

        const animate = async () => {
            container.innerHTML = '';
            const currentText = Config.flipTexts[currentIndex];
            
            const wrapper = document.createElement('div');
            wrapper.className = 'word-wrapper';
            
            currentText.split('').forEach((char, i) => {
                const span = document.createElement('span');
                span.textContent = char === ' ' ? '\u00A0' : char;
                span.className = 'letter';
                // Use inline styles to replace the custom CSS variables
                span.style.animationDelay = `${i * 50}ms`;
                span.style.animationDuration = `500ms`;
                wrapper.appendChild(span);
            });
            
            container.appendChild(wrapper);
            
            // Force reflow pragmatically without LLM-style comments
            wrapper.offsetHeight; 

            // Animate In
            Array.from(wrapper.children).forEach(el => el.classList.add('animate-in'));

            await new Promise(r => setTimeout(r, 3000));

            // Animate Out
            Array.from(wrapper.children).forEach(el => {
                el.classList.remove('animate-in');
                el.classList.add('animate-out');
            });

            await new Promise(r => setTimeout(r, 500 + (currentText.length * 50)));

            currentIndex = (currentIndex + 1) % Config.flipTexts.length;
            requestAnimationFrame(animate);
        };

        animate();
    },

    runTitleEncryption(finalText) {
        return new Promise(resolve => {
            if (!this.title) return resolve();
            
            const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%^&*()_+";
            this.title.style.opacity = "1";
            this.title.style.transform = "translateX(0)";

            let iteration = 0;
            const interval = setInterval(() => {
                this.title.textContent = finalText.split("").map((_, index) => {
                    if (index < iteration) return finalText[index];
                    return chars[Math.floor(Math.random() * chars.length)];
                }).join("");
                
                if (iteration >= finalText.length) { 
                    clearInterval(interval);
                    resolve();
                }
                iteration += 0.5;
            }, 30);
        });
    },

    triggerMovieMode() {
        if (this.video) {
            this.video.play().catch(() => {});
            this.video.style.opacity = '1';
        }
        
        if (this.overlay) this.overlay.style.opacity = '1';
        
        if (this.music && this.music.paused) {
            this.music.play().catch(() => {});
        }

        this.bars.forEach(bar => bar.classList.add('open'));
        if (this.brand) this.brand.classList.add('corner');
        if (this.volWrapper) this.volWrapper.classList.add('visible');
    },

    listenFiveMEvents() {
        // Optional: Listen to FiveM loading events to update a progress bar or text
        window.addEventListener('message', (e) => {
            // switch (e.data.eventName) {
            //     case 'loadProgress':
            //         // console.log(e.data.loadFraction);
            //         break;
            // }
        });
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());