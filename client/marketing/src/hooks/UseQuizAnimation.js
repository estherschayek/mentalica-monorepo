import { useEffect } from "react";

export default function useQuizAnimation() {
  useEffect(() => {
    const bubbles = [
      document.getElementById("bubble1"),
      document.getElementById("bubble2"),
      document.getElementById("bubble3"),
    ];

    function playAnimationLoop() {
      bubbles.forEach((bubble) => {
        if (bubble) {
          bubble.style.opacity = 0;
          bubble.style.animation = "none";
        }
      });

      setTimeout(() => {
        bubbles.forEach((bubble, index) => {
          if (bubble) {
            setTimeout(() => {
              bubble.style.animation = "fadeInUp 0.5s ease forwards";
            }, index * 800);
          }
        });
      }, 100);
    }

    playAnimationLoop();
    const intervalId = setInterval(playAnimationLoop, 5000);

    return () => clearInterval(intervalId); // cleanup on unmount
  }, []);
}
