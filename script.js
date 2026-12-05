document.addEventListener('DOMContentLoaded', () => {
    const videos = document.querySelectorAll('.reel-video');
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                const video = entry.target;
                const progressBar = video.parentElement.querySelector('.progress-bar');
                if (entry.isIntersecting) {
                    video.play();
                } else {
                    video.pause();
                    progressBar.style.width = '0%';
                }
            });
        },
        { threshold: 0.5 }
    );

    videos.forEach(video => {
        observer.observe(video);
        const progressBar = video.parentElement.querySelector('.progress-bar');

        // Update progress bar
        video.addEventListener('timeupdate', () => {
            const progress = (video.currentTime / video.duration) * 100;
            progressBar.style.width = `${progress}%`;
        });

        // Reset progress bar on video end
        video.addEventListener('ended', () => {
            progressBar.style.width = '0%';
            video.currentTime = 0; // Restart video
        });
    });
});