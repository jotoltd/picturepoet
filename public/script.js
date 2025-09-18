class PicturePoet {
    constructor() {
        this.currentImage = null;
        this.currentPoem = null;
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        // Upload elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.uploadSection = document.getElementById('uploadSection');
        
        // Preview elements
        this.imagePreview = document.getElementById('imagePreview');
        this.previewImg = document.getElementById('previewImg');
        this.generateBtn = document.getElementById('generateBtn');
        this.changePhotoBtn = document.getElementById('changePhotoBtn');
        
        // Loading elements
        this.loadingSection = document.getElementById('loadingSection');
        this.progressCircle = document.getElementById('progressCircle');
        this.progressText = document.getElementById('progressText');
        this.loadingTitle = document.getElementById('loadingTitle');
        this.loadingSubtitle = document.getElementById('loadingSubtitle');
        this.steps = {
            step1: document.getElementById('step1'),
            step2: document.getElementById('step2'),
            step3: document.getElementById('step3'),
            step4: document.getElementById('step4')
        };
        
        // Theme toggle
        this.themeToggle = document.getElementById('themeToggle');
        this.themeIcon = document.getElementById('themeIcon');
        
        // Poem elements
        this.poemSection = document.getElementById('poemSection');
        this.poemImg = document.getElementById('poemImg');
        this.poemText = document.getElementById('poemText');
        this.shareBtn = document.getElementById('shareBtn');
        this.createAnotherBtn = document.getElementById('createAnotherBtn');
        
        // Modal elements
        this.shareModal = document.getElementById('shareModal');
        this.closeModal = document.getElementById('closeModal');
        this.copyLinkBtn = document.getElementById('copyLinkBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.downloadPdfBtn = document.getElementById('downloadPdfBtn');
        this.downloadPdfModalBtn = document.getElementById('downloadPdfModalBtn');
        this.downloadImageBtn = document.getElementById('downloadImageBtn');
        this.copyTextBtn = document.getElementById('copyTextBtn');
        this.emailBtn = document.getElementById('emailBtn');
        
        
        // Social media buttons
        this.shareTwitter = document.getElementById('shareTwitter');
        this.shareFacebook = document.getElementById('shareFacebook');
        this.shareInstagram = document.getElementById('shareInstagram');
        this.shareLinkedIn = document.getElementById('shareLinkedIn');
        this.shareWhatsApp = document.getElementById('shareWhatsApp');
        this.shareReddit = document.getElementById('shareReddit');
        this.sharePinterest = document.getElementById('sharePinterest');
        this.shareTelegram = document.getElementById('shareTelegram');
        
        // Toast
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toastMessage');
        
        // Theme toggle
        this.themeToggle = document.getElementById('themeToggle');
        this.themeIcon = document.getElementById('themeIcon');
        
        // Logo
        this.logo = document.getElementById('logo');
    }

    bindEvents() {
        // Upload events - iOS Safari compatible
        this.uploadArea.addEventListener('click', (e) => {
            e.stopPropagation();
            this.fileInput.click();
        });
        this.uploadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.fileInput.click();
        });
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Drag and drop events
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Action buttons
        this.generateBtn.addEventListener('click', () => this.generatePoem());
        this.changePhotoBtn.addEventListener('click', () => {
            this.fileInput.value = '';
            this.resetToUpload();
        });
        
        this.createAnotherBtn.addEventListener('click', () => this.resetToUpload());
        
        // Share functionality
        this.shareBtn.addEventListener('click', () => this.openShareModal());
        this.closeModal.addEventListener('click', () => this.closeShareModal());
        this.copyLinkBtn.addEventListener('click', () => this.copyLink());
        this.downloadBtn.addEventListener('click', () => this.downloadPoem());
        this.downloadPdfBtn.addEventListener('click', () => this.downloadPDF());
        this.downloadPdfModalBtn.addEventListener('click', () => this.downloadPDF());
        this.downloadImageBtn.addEventListener('click', () => this.downloadPoem());
        this.copyTextBtn.addEventListener('click', () => this.copyPoemText());
        this.emailBtn.addEventListener('click', () => this.shareViaEmail());
        
        
        // Social media sharing
        this.shareTwitter.addEventListener('click', () => this.shareToTwitter());
        this.shareFacebook.addEventListener('click', () => this.shareToFacebook());
        this.shareInstagram.addEventListener('click', () => this.shareToInstagram());
        this.shareLinkedIn.addEventListener('click', () => this.shareToLinkedIn());
        this.shareWhatsApp.addEventListener('click', () => this.shareToWhatsApp());
        this.shareReddit.addEventListener('click', () => this.shareToReddit());
        this.sharePinterest.addEventListener('click', () => this.shareToPinterest());
        this.shareTelegram.addEventListener('click', () => this.shareToTelegram());
        
        // Close modal on outside click
        this.shareModal.addEventListener('click', (e) => {
            if (e.target === this.shareModal) {
                this.closeShareModal();
            }
        });
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Logo click to reset
        this.logo.addEventListener('click', () => this.resetToUpload());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeShareModal();
            }
        });
        
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    processFile(file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
            this.showToast('Please select an image file', 'error');
            return;
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            this.showToast('Image size should be less than 10MB', 'error');
            return;
        }

        this.currentImage = file;
        this.displayImagePreview(file);
    }

    displayImagePreview(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.previewImg.src = e.target.result;
            this.uploadArea.style.display = 'none';
            this.imagePreview.style.display = 'block';
            
            // Auto-generate poem immediately - no preview buttons
            setTimeout(() => {
                this.generatePoem();
            }, 300);
        };
        reader.readAsDataURL(file);
    }

    async generatePoem() {
        if (!this.currentImage) {
            this.showToast('Please select an image first', 'error');
            return;
        }

        // Show loading state
        this.showLoading();

        try {
            // Convert image to base64
            const base64Image = await this.fileToBase64(this.currentImage);
            
            // Send to backend
            const response = await fetch('/api/generate-poem', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    imageData: `data:${this.currentImage.type};base64,${base64Image}`
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('HTTP Error Response:', errorText);
                throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            console.log('API Response:', data);
            console.log('Request payload sent:', {
                imageData: `data:${this.currentImage.type};base64,${base64Image.substring(0, 50)}...`
            });
            
            if (data.poem) {
                this.currentPoem = data.poem;
                this.displayPoem(data.poem);
            } else {
                throw new Error(data.error || 'Failed to generate poem');
            }
        } catch (error) {
            console.error('Error generating poem:', error);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            this.showToast(`Failed to generate poem: ${error.message || 'Unknown error'}`, 'error');
            this.hideLoading();
        }
    }

    displayPoem(poem) {
        this.hideLoading();
        
        // Clear, crisp image loading
        this.poemImg.src = this.previewImg.src;
        this.poemImg.classList.remove('progressive-image');
        this.poemImg.style.filter = 'none'; // Ensure no blur
        
        this.poemText.textContent = poem;
        this.poemSection.style.display = 'block';
        
        // Trigger confetti animation
        this.showConfetti();
    }

    showConfetti() {
        const canvas = document.getElementById('confettiCanvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const confetti = [];
        const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];
        
        // Create confetti pieces
        for (let i = 0; i < 100; i++) {
            confetti.push({
                x: Math.random() * canvas.width,
                y: -10,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 3 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 4 + 2,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10
            });
        }
        
        let animationId;
        
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            for (let i = confetti.length - 1; i >= 0; i--) {
                const piece = confetti[i];
                
                // Update position
                piece.x += piece.vx;
                piece.y += piece.vy;
                piece.rotation += piece.rotationSpeed;
                
                // Apply gravity
                piece.vy += 0.1;
                
                // Draw confetti piece
                ctx.save();
                ctx.translate(piece.x, piece.y);
                ctx.rotate(piece.rotation * Math.PI / 180);
                ctx.fillStyle = piece.color;
                ctx.fillRect(-piece.size/2, -piece.size/2, piece.size, piece.size);
                ctx.restore();
                
                // Remove if off screen
                if (piece.y > canvas.height + 10) {
                    confetti.splice(i, 1);
                }
            }
            
            if (confetti.length > 0) {
                animationId = requestAnimationFrame(animate);
            } else {
                canvas.style.display = 'none';
            }
        }
        
        canvas.style.display = 'block';
        animate();
        
        // Hide confetti after 5 seconds
        setTimeout(() => {
            if (animationId) {
                cancelAnimationFrame(animationId);
                canvas.style.display = 'none';
            }
        }, 5000);
    }

    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                // Remove the data URL prefix to get just the base64 string
                const base64 = reader.result.split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    showLoading() {
        this.uploadSection.style.display = 'none';
        this.poemSection.style.display = 'none';
        this.loadingSection.style.display = 'block';
        
        // Reset progress
        this.updateProgress(0);
        this.resetSteps();
        
        // Start progress animation
        this.startProgressAnimation();
    }

    hideLoading() {
        this.loadingSection.style.display = 'none';
        
        // Scroll to poem section
        this.poemSection.scrollIntoView({ behavior: 'smooth' });
    }

    resetToUpload() {
        // Reset state
        this.currentImage = null;
        this.currentPoem = null;
        
        // Reset file input
        this.fileInput.value = '';
        
        // Show upload section
        this.poemSection.style.display = 'none';
        this.loadingSection.style.display = 'none';
        this.uploadSection.style.display = 'block';
        
        // Reset upload area
        this.uploadArea.style.display = 'block';
        this.imagePreview.style.display = 'none';
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    openShareModal() {
        this.shareModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeShareModal() {
        this.shareModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    async copyLink() {
        try {
            const url = window.location.href;
            await navigator.clipboard.writeText(url);
            this.showToast('Link copied to clipboard!');
            this.closeShareModal();
        } catch (error) {
            console.error('Failed to copy link:', error);
            this.showToast('Failed to copy link', 'error');
        }
    }

    downloadPoem() {
        if (!this.currentPoem || !this.poemImg.src) {
            this.showToast('No poem to download', 'error');
            return;
        }

        // Create a canvas to combine image and poem
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Create a new image element
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
            // Set canvas size
            canvas.width = 1200;
            canvas.height = 800;
            
            // Fill background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw image (left side)
            const imgWidth = 500;
            const imgHeight = (img.height / img.width) * imgWidth;
            const imgY = (canvas.height - imgHeight) / 2;
            ctx.drawImage(img, 50, imgY, imgWidth, imgHeight);
            
            // Draw poem (right side)
            ctx.fillStyle = '#1f2937';
            ctx.font = '24px "Playfair Display", serif';
            ctx.textAlign = 'left';
            
            const poemX = 600;
            const poemY = 100;
            const lineHeight = 36;
            const maxWidth = 500;
            
            // Split poem into lines
            const words = this.currentPoem.split(' ');
            const lines = [];
            let currentLine = '';
            
            words.forEach(word => {
                const testLine = currentLine + word + ' ';
                const metrics = ctx.measureText(testLine);
                
                if (metrics.width > maxWidth && currentLine !== '') {
                    lines.push(currentLine.trim());
                    currentLine = word + ' ';
                } else {
                    currentLine = testLine;
                }
            });
            lines.push(currentLine.trim());
            
            // Draw lines
            lines.forEach((line, index) => {
                ctx.fillText(line, poemX, poemY + (index * lineHeight));
            });
            
            // Add title
            ctx.font = 'bold 32px "Playfair Display", serif';
            ctx.fillText('Picture Poet', 50, 50);
            
            // Download the canvas as image
            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'picture-poet-poem.png';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                this.showToast('Poem downloaded successfully!');
                this.closeShareModal();
            });
        };
        
        img.src = this.poemImg.src;
    }

    async copyPoemText() {
        if (!this.currentPoem) {
            this.showToast('No poem to copy', 'error');
            return;
        }

        try {
            await navigator.clipboard.writeText(this.currentPoem);
            this.showToast('Poem text copied to clipboard!');
            this.closeShareModal();
        } catch (error) {
            console.error('Failed to copy poem text:', error);
            this.showToast('Failed to copy poem text', 'error');
        }
    }

    async downloadPDF() {
        if (!this.currentPoem || !this.poemImg.src) {
            this.showToast('No poem to download', 'error');
            return;
        }

        try {
            // Show loading state
            this.showToast('Generating stunning HD PDF...', 'info');

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('portrait', 'mm', 'a4');
            
            // A4 dimensions: 210mm x 297mm
            const pageWidth = 210;
            const pageHeight = 297;
            const margin = 15;

            // Add subtle background
            doc.setFillColor(250, 250, 252);
            doc.rect(0, 0, pageWidth, pageHeight, 'F');

            // Load and add the image
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
                img.src = this.poemImg.src;
            });

            // Calculate poem lines to determine layout strategy
            const poemLines = this.currentPoem.split('\n').filter(line => line.trim());
            const estimatedPoemHeight = poemLines.length * 7; // Rough estimate
            
            let imageWidth, imageHeight, imageX, imageY;
            let poemX, poemY, poemWidth;
            
            const imageAspectRatio = img.width / img.height;
            
            // Smart layout: side-by-side if poem is short, stacked if poem is long
            if (estimatedPoemHeight < 100 && imageAspectRatio > 0.7) {
                // SIDE-BY-SIDE LAYOUT for shorter poems and wider images
                const availableWidth = pageWidth - (margin * 3); // Account for spacing
                imageWidth = availableWidth * 0.55; // Image takes 55% of width
                imageHeight = imageWidth / imageAspectRatio;
                
                // If image is too tall, adjust
                const maxImageHeight = pageHeight - (margin * 2);
                if (imageHeight > maxImageHeight) {
                    imageHeight = maxImageHeight;
                    imageWidth = imageHeight * imageAspectRatio;
                }
                
                imageX = margin;
                imageY = (pageHeight - imageHeight) / 2; // Center vertically
                
                // Poem on the right
                poemX = imageX + imageWidth + 15;
                poemY = imageY + 20;
                poemWidth = pageWidth - poemX - margin;
                
            } else {
                // STACKED LAYOUT for longer poems or tall images
                // Calculate available space more precisely
                const availableHeight = pageHeight - (margin * 2) - 30; // Reserve space for poem
                const maxImageHeight = Math.min(availableHeight * 0.65, 160); // Max 65% of available height
                
                imageWidth = pageWidth - (margin * 2); // Full width
                imageHeight = imageWidth / imageAspectRatio;
                
                // If image is too tall, limit height and adjust width
                if (imageHeight > maxImageHeight) {
                    imageHeight = maxImageHeight;
                    imageWidth = imageHeight * imageAspectRatio;
                }
                
                // Center the image horizontally
                imageX = (pageWidth - imageWidth) / 2;
                imageY = margin;
                
                // Poem below with calculated spacing
                poemY = imageY + imageHeight + 15;
                poemX = margin;
                poemWidth = pageWidth - (margin * 2);
            }

            // Create high-quality canvas for the image
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Use high DPI for crisp image quality
            const scaleFactor = 3; // 3x resolution for HD quality
            canvas.width = img.width * scaleFactor;
            canvas.height = img.height * scaleFactor;
            ctx.scale(scaleFactor, scaleFactor);
            
            // Enable high-quality image rendering
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            
            ctx.drawImage(img, 0, 0, img.width, img.height);
            const imageData = canvas.toDataURL('image/jpeg', 0.95); // High quality JPEG
            
            // Add simple elegant shadow
            doc.setFillColor(230, 230, 230);
            doc.rect(imageX + 2, imageY + 2, imageWidth, imageHeight, 'F');

            // Add clean white border
            doc.setFillColor(255, 255, 255);
            doc.rect(imageX - 2, imageY - 2, imageWidth + 4, imageHeight + 4, 'F');
            
            // Add the HD image
            doc.addImage(imageData, 'JPEG', imageX, imageY, imageWidth, imageHeight);

            // Calculate available height for poem
            const availableHeight = pageHeight - poemY - margin;
            
            // Add elegant poem background with subtle border
            const poemBgX = poemX - 8;
            const poemBgY = poemY - 12;
            const poemBgWidth = poemWidth + 16;
            const poemBgHeight = Math.min(availableHeight + 20, pageHeight - poemBgY - margin);
            
            // Simple background for poem area
            doc.setFillColor(248, 248, 250);
            doc.rect(poemBgX, poemBgY, poemBgWidth, poemBgHeight, 'F');

            // Add poem text with optimized formatting for single page
            doc.setTextColor(45, 45, 55); // Rich dark color with slight warmth
            doc.setFontSize(12); // Slightly smaller to fit better
            doc.setFont('times', 'italic');
            
            let currentY = poemY;
            const lineHeight = 6; // Tighter spacing to fit on one page

            // Calculate if we need to adjust font size to fit
            const totalPoemHeight = poemLines.length * lineHeight;
            let fontSize = 12;
            let adjustedLineHeight = lineHeight;
            
            if (totalPoemHeight > availableHeight) {
                // Adjust font size and line height to fit
                const ratio = availableHeight / totalPoemHeight;
                fontSize = Math.max(9, Math.floor(12 * ratio));
                adjustedLineHeight = Math.max(4, Math.floor(lineHeight * ratio));
                doc.setFontSize(fontSize);
            }

            // Center or left-align poem text based on layout
            poemLines.forEach((line, index) => {
                if (line.trim() === '') {
                    // Add spacing between stanzas
                    currentY += adjustedLineHeight * 0.5;
                } else {
                    // Center each line of the poem
                    const textWidth = doc.getTextWidth(line);
                    const textX = (poemWidth - textWidth) / 2 + poemX;
                    doc.text(line, textX, currentY);
                    currentY += adjustedLineHeight;
                }
            });

            // Simple line decoration below poem
            const endFlourish = currentY + 8;
            if (endFlourish < pageHeight - margin - 10) {
                doc.setDrawColor(150, 150, 150);
                doc.setLineWidth(0.5);
                const endCenterX = poemX + (poemWidth / 2);
                doc.line(endCenterX - 20, endFlourish, endCenterX + 20, endFlourish);
            }

            // Save the PDF with a clean filename
            const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
            doc.save(`poem-${timestamp}.pdf`);
            
            this.showToast('Stunning HD PDF downloaded! 🎨✨');
            this.closeShareModal();

        } catch (error) {
            console.error('Failed to generate PDF:', error);
            this.showToast('Failed to generate PDF', 'error');
        }
    }

    updateProgress(percentage) {
        const circumference = 2 * Math.PI * 50; // radius = 50
        const offset = circumference - (percentage / 100) * circumference;
        
        if (this.progressCircle) {
            this.progressCircle.style.strokeDashoffset = offset;
        }
        
        if (this.progressText) {
            this.progressText.textContent = `${Math.round(percentage)}%`;
        }
    }

    resetSteps() {
        Object.values(this.steps).forEach(step => {
            if (step) step.classList.remove('active');
        });
    }

    activateStep(stepNumber) {
        const step = this.steps[`step${stepNumber}`];
        if (step) {
            step.classList.add('active');
        }
    }

    updateLoadingText(title, subtitle) {
        if (this.loadingTitle) this.loadingTitle.textContent = title;
        if (this.loadingSubtitle) this.loadingSubtitle.textContent = subtitle;
    }

    startProgressAnimation() {
        const steps = [
            { progress: 25, step: 1, title: "Analyzing your photo...", subtitle: "Examining colors, subjects, and composition" },
            { progress: 50, step: 2, title: "Understanding context...", subtitle: "Interpreting mood, atmosphere, and emotional elements" },
            { progress: 75, step: 3, title: "Crafting poetry...", subtitle: "Weaving words into beautiful verses" },
            { progress: 100, step: 4, title: "Adding final touches...", subtitle: "Polishing your personalized poem" }
        ];

        let currentStep = 0;
        
        const animateStep = () => {
            if (currentStep < steps.length) {
                const step = steps[currentStep];
                
                // Update progress
                this.updateProgress(step.progress);
                
                // Activate step
                this.activateStep(step.step);
                
                // Update text
                this.updateLoadingText(step.title, step.subtitle);
                
                currentStep++;
                
                // Continue to next step after delay
                setTimeout(animateStep, 1500);
            }
        };
        
        // Start animation after a brief delay
        setTimeout(animateStep, 500);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        
        // Update icon
        if (newTheme === 'dark') {
            this.themeIcon.className = 'fas fa-sun';
        } else {
            this.themeIcon.className = 'fas fa-moon';
        }
        
        // Save preference
        localStorage.setItem('theme', newTheme);
        
        // Add rotation animation
        this.themeToggle.style.transform = 'rotate(360deg)';
        setTimeout(() => {
            this.themeToggle.style.transform = '';
        }, 300);
    }

    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        if (savedTheme === 'dark') {
            this.themeIcon.className = 'fas fa-sun';
        } else {
            this.themeIcon.className = 'fas fa-moon';
        }
    }

    getShareText() {
        return `Check out this beautiful poem created from my photo using Picture Poet! 🎭✨\n\n"${this.currentPoem}"\n\nCreate your own at ${window.location.origin}`;
    }

    shareToTwitter() {
        const text = encodeURIComponent(`🎭 Just created a beautiful poem from my photo! ✨\n\n"${this.currentPoem.substring(0, 200)}${this.currentPoem.length > 200 ? '...' : ''}"\n\nTry it yourself:`);
        const url = encodeURIComponent(window.location.origin);
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
        this.closeShareModal();
    }

    shareToFacebook() {
        const url = encodeURIComponent(window.location.origin);
        const quote = encodeURIComponent(this.getShareText());
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${quote}`, '_blank');
        this.closeShareModal();
    }

    shareToInstagram() {
        // Instagram doesn't support direct text sharing, so we'll copy text and show instructions
        navigator.clipboard.writeText(this.getShareText()).then(() => {
            this.showToast('Text copied! Open Instagram and paste in your story or post.');
        });
        this.closeShareModal();
    }

    shareToLinkedIn() {
        const url = encodeURIComponent(window.location.origin);
        const title = encodeURIComponent('Picture Poet - Poetry from Photos');
        const summary = encodeURIComponent(this.getShareText());
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${title}&summary=${summary}`, '_blank');
        this.closeShareModal();
    }

    shareToWhatsApp() {
        const text = encodeURIComponent(this.getShareText());
        window.open(`https://wa.me/?text=${text}`, '_blank');
        this.closeShareModal();
    }

    shareToReddit() {
        const url = encodeURIComponent(window.location.origin);
        const title = encodeURIComponent('Created this beautiful poem from my photo! 🎭');
        window.open(`https://reddit.com/submit?url=${url}&title=${title}`, '_blank');
        this.closeShareModal();
    }

    shareToPinterest() {
        const url = encodeURIComponent(window.location.origin);
        const description = encodeURIComponent(this.getShareText());
        const media = encodeURIComponent(this.poemImg.src);
        window.open(`https://pinterest.com/pin/create/button/?url=${url}&media=${media}&description=${description}`, '_blank');
        this.closeShareModal();
    }

    shareToTelegram() {
        const text = encodeURIComponent(this.getShareText());
        window.open(`https://t.me/share/url?url=${window.location.origin}&text=${text}`, '_blank');
        this.closeShareModal();
    }

    shareViaEmail() {
        const subject = encodeURIComponent('Beautiful Poem from Picture Poet');
        const body = encodeURIComponent(this.getShareText());
        window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
        this.closeShareModal();
    }

    showToast(message, type = 'success') {
        this.toastMessage.textContent = message;
        
        // Update toast styling based on type
        if (type === 'error') {
            this.toast.style.background = '#ef4444';
        } else if (type === 'info') {
            this.toast.style.background = '#3b82f6';
        } else {
            this.toast.style.background = '#10b981';
        }
        
        this.toast.style.display = 'block';
        
        // Hide after 3 seconds (longer for info messages)
        const hideDelay = type === 'info' ? 4000 : 3000;
        setTimeout(() => {
            this.toast.style.display = 'none';
        }, hideDelay);
    }


    async generatePDFForPrint() {
        // Generate the REAL PDF using the same logic as downloadPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('portrait', 'mm', 'a4');
        
        // A4 dimensions: 210mm x 297mm
        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 15;

        // Add subtle background
        doc.setFillColor(250, 250, 252);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');

        // Load and add the image
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = this.poemImg.src;
        });

        // Calculate poem lines to determine layout strategy
        const poemLines = this.currentPoem.split('\n').filter(line => line.trim());
        const estimatedPoemHeight = poemLines.length * 7;
        
        let imageWidth, imageHeight, imageX, imageY;
        let poemX, poemY, poemWidth;
        
        const imageAspectRatio = img.width / img.height;
        
        // Smart layout: side-by-side if poem is short, stacked if poem is long
        if (estimatedPoemHeight < 100 && imageAspectRatio > 0.7) {
            // SIDE-BY-SIDE LAYOUT
            const availableWidth = pageWidth - (margin * 3);
            imageWidth = availableWidth * 0.55;
            imageHeight = imageWidth / imageAspectRatio;
            
            if (imageHeight > pageHeight - (margin * 2)) {
                imageHeight = pageHeight - (margin * 2);
                imageWidth = imageHeight * imageAspectRatio;
            }
            
            imageX = margin;
            imageY = (pageHeight - imageHeight) / 2;
            
            poemX = imageX + imageWidth + 15;
            poemY = imageY + 20;
            poemWidth = pageWidth - poemX - margin;
            
        } else {
            // STACKED LAYOUT
            const availableHeight = pageHeight - (margin * 2) - 30;
            const maxImageHeight = Math.min(availableHeight * 0.65, 160);
            
            imageWidth = pageWidth - (margin * 2);
            imageHeight = imageWidth / imageAspectRatio;
            
            if (imageHeight > maxImageHeight) {
                imageHeight = maxImageHeight;
                imageWidth = imageHeight * imageAspectRatio;
            }
            
            imageX = (pageWidth - imageWidth) / 2;
            imageY = margin;
            
            poemY = imageY + imageHeight + 15;
            poemX = margin;
            poemWidth = pageWidth - (margin * 2);
        }

        // Create high-quality canvas for the image
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const scaleFactor = 3;
        canvas.width = img.width * scaleFactor;
        canvas.height = img.height * scaleFactor;
        ctx.scale(scaleFactor, scaleFactor);
        
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        ctx.drawImage(img, 0, 0, img.width, img.height);
        const imageData = canvas.toDataURL('image/jpeg', 0.95);
        
        // Add simple shadow
        doc.setFillColor(230, 230, 230);
        doc.rect(imageX + 2, imageY + 2, imageWidth, imageHeight, 'F');

        // Add white border
        doc.setFillColor(255, 255, 255);
        doc.rect(imageX - 2, imageY - 2, imageWidth + 4, imageHeight + 4, 'F');
        
        // Add the HD image
        doc.addImage(imageData, 'JPEG', imageX, imageY, imageWidth, imageHeight);

        // Calculate available height for poem
        const availableHeight = pageHeight - poemY - margin;
        
        // Add simple background for poem area
        const poemBgX = poemX - 8;
        const poemBgY = poemY - 12;
        const poemBgWidth = poemWidth + 16;
        const poemBgHeight = Math.min(availableHeight + 20, pageHeight - poemBgY - margin);
        
        doc.setFillColor(248, 248, 250);
        doc.rect(poemBgX, poemBgY, poemBgWidth, poemBgHeight, 'F');

        // Add poem text
        doc.setTextColor(45, 45, 55);
        doc.setFontSize(12);
        doc.setFont('times', 'italic');
        
        let currentY = poemY;
        const lineHeight = 6;

        // Calculate if we need to adjust font size to fit
        const totalPoemHeight = poemLines.length * lineHeight;
        let fontSize = 12;
        let adjustedLineHeight = lineHeight;
        
        if (totalPoemHeight > availableHeight) {
            const ratio = availableHeight / totalPoemHeight;
            fontSize = Math.max(9, Math.floor(12 * ratio));
            adjustedLineHeight = Math.max(4, Math.floor(lineHeight * ratio));
            doc.setFontSize(fontSize);
        }

        // Add poem lines
        poemLines.forEach((line) => {
            if (line.trim() === '') {
                currentY += adjustedLineHeight * 0.5;
            } else {
                const textWidth = doc.getTextWidth(line);
                const textX = (poemWidth - textWidth) / 2 + poemX;
                doc.text(line, textX, currentY);
                currentY += adjustedLineHeight;
            }
        });

        // Add simple line decoration below poem
        const endFlourish = currentY + 8;
        if (endFlourish < pageHeight - margin - 10) {
            doc.setDrawColor(150, 150, 150);
            doc.setLineWidth(0.5);
            const endCenterX = poemX + (poemWidth / 2);
            doc.line(endCenterX - 20, endFlourish, endCenterX + 20, endFlourish);
        }

        // Return base64 PDF data
        return doc.output('datauristring').split(',')[1];
    }

    showOrderConfirmationModal(orderResult) {
        // Create a big, obvious confirmation modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.style.zIndex = '10000';
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px; text-align: center; padding: 40px;">
                <div style="font-size: 4rem; margin-bottom: 20px;">🎉</div>
                <h2 style="color: #059669; margin-bottom: 20px;">Order Successfully Placed!</h2>
                
                <div style="background: #f0f9ff; padding: 30px; border-radius: 12px; margin: 20px 0;">
                    <h3 style="margin-bottom: 15px;">📋 Order Details</h3>
                    <p><strong>Order ID:</strong> <code style="background: #e5e7eb; padding: 4px 8px; border-radius: 4px;">${orderResult.orderReference}</code></p>
                    <p><strong>Status:</strong> <span style="color: #059669; font-weight: bold;">${orderResult.status.toUpperCase()}</span></p>
                    <p><strong>Estimated Delivery:</strong> ${orderResult.estimatedDelivery}</p>
                </div>
                
                <div style="background: #dcfce7; padding: 20px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #16a34a;">
                    <h4 style="color: #15803d; margin-bottom: 10px;">✅ REAL ORDER PLACED!</h4>
                    <p style="color: #15803d; font-size: 0.9rem;">
                        This is a REAL order sent to Gelato for printing! Your poem PDF has been uploaded and will be printed and shipped to your address.
                    </p>
                </div>
                
                <div style="background: #ecfdf5; padding: 20px; border-radius: 12px; margin: 20px 0;">
                    <h4 style="color: #065f46; margin-bottom: 10px;">📧 What Happens Next?</h4>
                    <ul style="text-align: left; color: #065f46; margin: 0; padding-left: 20px;">
                        <li>You'll receive an email confirmation from Gelato</li>
                        <li>Your poem PDF is being processed for printing</li>
                        <li>The print will be produced and shipped to your address</li>
                        <li>You'll get tracking information once shipped</li>
                        <li>Delivery typically takes 3-7 business days</li>
                    </ul>
                </div>
                
                <button class="btn btn-primary" onclick="this.closest('.modal').remove()" style="margin-top: 20px; padding: 15px 30px; font-size: 1.1rem;">
                    <i class="fas fa-check"></i> Got It!
                </button>
            </div>
        `;
        
        // Add click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        document.body.appendChild(modal);
        
        // Also show a toast
        this.showToast('Test order completed successfully! 🎉', 'success');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new PicturePoet();
    app.initializeTheme();
    app.startProgressAnimation();
});

// Add some nice loading animations
document.addEventListener('DOMContentLoaded', () => {
    // Add stagger animation to elements
    const elements = document.querySelectorAll('.upload-section, .poem-section');
    elements.forEach((el, index) => {
        el.style.animationDelay = `${index * 0.1}s`;
    });
});
