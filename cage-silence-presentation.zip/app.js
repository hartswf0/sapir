class CagePresentation {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 6;
        this.isTransitioning = false;
        this.audioSources = {
            anechoic_chamber: "https://www.youtube.com/watch?v=jS9ZOlFB-kI",
            433_performance: "https://soundcloud.com/idee-und-klang/jc-4-33",
            prepared_piano: "https://open.spotify.com/track/59gPkYZdPa57jGK8j6Hjw8",
            sonatas_interludes: "https://www.youtube.com/watch?v=N0-y8oNDLgU",
            mim_performance: "https://www.youtube.com/watch?v=Mr9YnBaZBgc"
        };
        this.silenceTimer = null;
        this.timerDuration = 60;
        this.currentTimer = 0;
        
        this.init();
    }

    init() {
        // Ensure DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupPresentation());
        } else {
            this.setupPresentation();
        }
    }

    setupPresentation() {
        this.bindEvents();
        this.updateProgress();
        this.updateNavigation();
        this.animateInitialSlide();
    }

    bindEvents() {
        // Navigation buttons - with more robust event handling
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.prevSlide();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.nextSlide();
            });
        }

        // Slide indicators
        document.querySelectorAll('.indicator').forEach((indicator, index) => {
            indicator.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.goToSlide(index);
            });
        });

        // Keyboard navigation - improved handling
        document.addEventListener('keydown', (e) => {
            // Only handle if not in an input field
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            switch(e.code) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.prevSlide();
                    break;
                case 'ArrowRight':
                case 'Space':
                    e.preventDefault();
                    this.nextSlide();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goToSlide(0);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goToSlide(this.totalSlides - 1);
                    break;
            }
        });

        // Audio controls
        document.querySelectorAll('.play-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.handleAudioPlay(e);
            });
        });

        // Silence timer
        const silenceBtn = document.getElementById('silenceTimer');
        if (silenceBtn) {
            silenceBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.startSilenceTimer();
            });
        }
    }

    animateInitialSlide() {
        // Add entrance animations to the first slide
        const firstSlide = document.querySelector('.slide[data-slide="0"]');
        if (firstSlide) {
            const titleWords = firstSlide.querySelectorAll('.title-word');
            titleWords.forEach((word, index) => {
                word.style.animationDelay = `${0.2 + index * 0.2}s`;
            });
        }
    }

    nextSlide() {
        console.log('nextSlide called, current:', this.currentSlide, 'total:', this.totalSlides, 'transitioning:', this.isTransitioning);
        if (this.currentSlide < this.totalSlides - 1 && !this.isTransitioning) {
            this.goToSlide(this.currentSlide + 1);
        }
    }

    prevSlide() {
        console.log('prevSlide called, current:', this.currentSlide, 'transitioning:', this.isTransitioning);
        if (this.currentSlide > 0 && !this.isTransitioning) {
            this.goToSlide(this.currentSlide - 1);
        }
    }

    goToSlide(slideIndex) {
        console.log('goToSlide called with:', slideIndex, 'current:', this.currentSlide);
        
        if (slideIndex === this.currentSlide || this.isTransitioning) {
            console.log('Blocked: same slide or transitioning');
            return;
        }
        if (slideIndex < 0 || slideIndex >= this.totalSlides) {
            console.log('Blocked: invalid slide index');
            return;
        }

        this.isTransitioning = true;
        
        // Get slide elements
        const currentSlideEl = document.querySelector('.slide.active');
        const nextSlideEl = document.querySelector(`.slide[data-slide="${slideIndex}"]`);
        
        console.log('Current slide element:', currentSlideEl);
        console.log('Next slide element:', nextSlideEl);

        // Remove active class from current slide
        if (currentSlideEl) {
            currentSlideEl.classList.remove('active');
            if (slideIndex < this.currentSlide) {
                currentSlideEl.classList.add('prev');
            }
        }

        // Add active class to next slide
        if (nextSlideEl) {
            nextSlideEl.classList.add('active');
            nextSlideEl.classList.remove('prev');
            
            // Add fade-in class for content animation
            const content = nextSlideEl.querySelector('.slide-content');
            if (content) {
                content.classList.add('fade-in');
                setTimeout(() => content.classList.remove('fade-in'), 600);
            }
        }

        this.currentSlide = slideIndex;
        this.updateProgress();
        this.updateNavigation();
        this.stopAllAudio();

        // Reset transition lock
        setTimeout(() => {
            this.isTransitioning = false;
            // Clean up prev classes
            document.querySelectorAll('.slide.prev').forEach(slide => {
                slide.classList.remove('prev');
            });
            console.log('Transition complete to slide:', this.currentSlide);
        }, 800);
    }

    updateProgress() {
        const progress = ((this.currentSlide + 1) / this.totalSlides) * 100;
        const progressFill = document.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }
    }

    updateNavigation() {
        // Update indicators
        document.querySelectorAll('.indicator').forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentSlide);
        });

        // Update navigation buttons
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) {
            prevBtn.disabled = this.currentSlide === 0;
            prevBtn.style.opacity = this.currentSlide === 0 ? '0.3' : '1';
        }
        if (nextBtn) {
            nextBtn.disabled = this.currentSlide === this.totalSlides - 1;
            nextBtn.style.opacity = this.currentSlide === this.totalSlides - 1 ? '0.3' : '1';
        }
    }

    handleAudioPlay(e) {
        const btn = e.target;
        const audioType = btn.getAttribute('data-audio');
        const audioUrl = this.audioSources[audioType];

        console.log('Audio play requested:', audioType, audioUrl);

        if (!audioUrl) {
            console.log('No audio URL found for:', audioType);
            return;
        }

        // Stop all other audio
        this.stopAllAudio();

        // Toggle this audio
        if (btn.classList.contains('playing')) {
            this.stopAudio(btn);
        } else {
            this.playAudio(btn, audioUrl);
        }
    }

    playAudio(btn, url) {
        btn.classList.add('playing');
        const originalText = btn.textContent;
        btn.textContent = originalText.replace('🎵', '⏸️');
        
        // Show audio visualization
        const audioViz = document.getElementById('audioViz');
        if (audioViz) {
            audioViz.classList.add('active');
        }

        // Create a mock "playing" state that lasts for a reasonable time
        const playingTimeout = setTimeout(() => {
            this.stopAudio(btn);
        }, 30000); // Auto-stop after 30 seconds
        
        // Store timeout for cleanup
        btn.playingTimeout = playingTimeout;

        // Show notification
        this.showAudioNotification(url);
    }

    stopAudio(btn) {
        btn.classList.remove('playing');
        const currentText = btn.textContent;
        btn.textContent = currentText.replace('⏸️', '🎵');
        
        // Clear timeout if exists
        if (btn.playingTimeout) {
            clearTimeout(btn.playingTimeout);
            delete btn.playingTimeout;
        }
        
        // Hide audio visualization if no audio is playing
        const anyPlaying = document.querySelector('.play-btn.playing');
        if (!anyPlaying) {
            const audioViz = document.getElementById('audioViz');
            if (audioViz) {
                audioViz.classList.remove('active');
            }
        }
    }

    stopAllAudio() {
        document.querySelectorAll('.play-btn.playing').forEach(btn => {
            this.stopAudio(btn);
        });
    }

    showAudioNotification(url) {
        // Remove any existing notifications
        const existing = document.querySelector('.audio-notification');
        if (existing) {
            existing.remove();
        }

        // Create new notification
        const notification = document.createElement('div');
        notification.className = 'audio-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(50, 184, 198, 0.95);
            color: #134252;
            padding: 16px 20px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 500;
            z-index: 10000;
            backdrop-filter: blur(10px);
            max-width: 320px;
            cursor: pointer;
            animation: slideInRight 0.4s ease-out;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
        `;
        
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span>🎵</span>
                <strong>Audio Source Available</strong>
            </div>
            <div style="font-size: 12px; opacity: 0.9;">Click to open: ${this.getDomainFromUrl(url)}</div>
        `;

        // Add click handler
        notification.addEventListener('click', () => {
            window.open(url, '_blank');
            notification.remove();
        });

        // Add animation styles if needed
        if (!document.querySelector('#audioNotificationStyles')) {
            const style = document.createElement('style');
            style.id = 'audioNotificationStyles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (document.body.contains(notification)) {
                notification.style.animation = 'slideOutRight 0.4s ease-in';
                setTimeout(() => {
                    if (document.body.contains(notification)) {
                        notification.remove();
                    }
                }, 400);
            }
        }, 5000);
    }

    getDomainFromUrl(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.hostname.replace('www.', '');
        } catch {
            return 'External Link';
        }
    }

    startSilenceTimer() {
        const btn = document.getElementById('silenceTimer');
        const display = document.getElementById('timerDisplay');
        
        if (this.silenceTimer) {
            // Stop existing timer
            this.endSilenceTimer();
            return;
        }

        // Start new timer
        this.currentTimer = this.timerDuration;
        btn.textContent = 'Stop Silence Session';
        if (display) {
            display.textContent = this.currentTimer;
            display.classList.remove('hidden');
        }

        // Dim the screen for meditation mode
        this.enterAnechoicMode();

        this.silenceTimer = setInterval(() => {
            this.currentTimer--;
            if (display) {
                display.textContent = this.currentTimer;
            }

            if (this.currentTimer <= 0) {
                this.endSilenceTimer();
            }
        }, 1000);
    }

    endSilenceTimer() {
        if (this.silenceTimer) {
            clearInterval(this.silenceTimer);
            this.silenceTimer = null;
        }
        
        const btn = document.getElementById('silenceTimer');
        const display = document.getElementById('timerDisplay');
        
        if (btn) btn.textContent = 'Listen to Silence (60s)';
        if (display) display.classList.add('hidden');
        
        this.exitAnechoicMode();
        this.showCompletionMessage();
    }

    enterAnechoicMode() {
        // Remove existing overlay if present
        const existing = document.getElementById('anechoicOverlay');
        if (existing) existing.remove();

        // Create overlay for anechoic chamber effect
        const overlay = document.createElement('div');
        overlay.id = 'anechoicOverlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(19, 52, 59, 0.85);
            z-index: 5000;
            backdrop-filter: blur(3px);
            transition: opacity 1s ease;
            opacity: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: rgba(50, 184, 198, 0.8);
            font-size: 18px;
            text-align: center;
        `;
        
        overlay.innerHTML = `
            <div>
                <div style="font-size: 24px; margin-bottom: 16px;">🧘‍♀️</div>
                <div>Listening to silence...</div>
                <div style="font-size: 14px; margin-top: 8px; opacity: 0.7;">Notice the sounds that emerge</div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Fade in the overlay
        setTimeout(() => {
            overlay.style.opacity = '1';
        }, 100);
    }

    exitAnechoicMode() {
        const overlay = document.getElementById('anechoicOverlay');
        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => {
                if (document.body.contains(overlay)) {
                    overlay.remove();
                }
            }, 1000);
        }
    }

    showCompletionMessage() {
        const message = document.createElement('div');
        message.className = 'completion-message';
        message.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(50, 184, 198, 0.95);
            color: #134252;
            padding: 32px;
            border-radius: 16px;
            font-size: 16px;
            font-weight: 500;
            z-index: 10001;
            text-align: center;
            backdrop-filter: blur(20px);
            max-width: 400px;
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
            animation: completionFade 0.6s ease-out;
        `;
        
        message.innerHTML = `
            <div style="font-size: 28px; margin-bottom: 16px;">🧘‍♀️</div>
            <div style="font-size: 20px; margin-bottom: 12px;">Silence Complete</div>
            <div>You have experienced one minute of intentional listening.</div>
            <div style="margin-top: 12px; font-size: 14px; opacity: 0.8;">Notice the sounds that were always there.</div>
        `;

        // Add completion animation styles
        if (!document.querySelector('#completionStyles')) {
            const style = document.createElement('style');
            style.id = 'completionStyles';
            style.textContent = `
                @keyframes completionFade {
                    from { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                    to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (document.body.contains(message)) {
                message.style.animation = 'completionFade 0.6s ease-out reverse';
                setTimeout(() => {
                    if (document.body.contains(message)) {
                        message.remove();
                    }
                }, 600);
            }
        }, 4000);
    }
}

// Initialize the presentation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Create global instance
    window.cagePresentation = new CagePresentation();
    
    // Add some extra interactive touches
    setTimeout(() => {
        addInteractiveEnhancements();
    }, 1000);
});

function addInteractiveEnhancements() {
    // Add hover effects to morphism items
    document.querySelectorAll('.morphism-item').forEach(item => {
        item.addEventListener('mouseenter', () => {
            const arrow = item.querySelector('.arrow');
            if (arrow) {
                arrow.style.transform = 'scale(1.2) rotate(5deg)';
                arrow.style.transition = 'transform 0.3s ease';
                arrow.style.color = 'rgba(50, 184, 198, 1)';
            }
        });
        
        item.addEventListener('mouseleave', () => {
            const arrow = item.querySelector('.arrow');
            if (arrow) {
                arrow.style.transform = 'scale(1) rotate(0deg)';
                arrow.style.color = '';
            }
        });
    });

    // Add click-to-reveal functionality for entity lists
    document.querySelectorAll('.entity-list li, .concept-list li').forEach(item => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', () => {
            item.style.background = 'rgba(50, 184, 198, 0.15)';
            item.style.borderRadius = '6px';
            item.style.padding = '12px 8px';
            item.style.transition = 'all 0.3s ease';
            item.style.transform = 'translateX(8px)';
            
            setTimeout(() => {
                item.style.background = '';
                item.style.borderRadius = '';
                item.style.padding = '';
                item.style.transform = '';
            }, 2000);
        });
    });
}

// Utility functions for external access
window.CageUtils = {
    openAudioSource: (type) => {
        if (window.cagePresentation && window.cagePresentation.audioSources[type]) {
            const url = window.cagePresentation.audioSources[type];
            window.open(url, '_blank');
        }
    },
    
    goToSlide: (index) => {
        if (window.cagePresentation) {
            window.cagePresentation.goToSlide(index);
        }
    },
    
    getCurrentSlide: () => {
        return window.cagePresentation ? window.cagePresentation.currentSlide : 0;
    },

    startSilenceSession: () => {
        if (window.cagePresentation) {
            window.cagePresentation.startSilenceTimer();
        }
    }
};

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden && window.cagePresentation) {
        window.cagePresentation.stopAllAudio();
    }
});

// Handle window resize
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (window.cagePresentation) {
            window.cagePresentation.updateProgress();
        }
    }, 250);
});