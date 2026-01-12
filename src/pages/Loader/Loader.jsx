import React, { useEffect, useRef } from 'react';

const Loader = () => {
    const topTriangleRef = useRef(null);
    const bottomTriangleRef = useRef(null);
    const bgCircleRef = useRef(null);
    const textRef = useRef(null);
    const logoContainerRef = useRef(null);

    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js';
        script.async = true;

        script.onload = () => {
            const gsap = window.gsap;
            const tl = gsap.timeline();

            // Background circle animation - smoother
            tl.fromTo(
                bgCircleRef.current,
                { scale: 0, opacity: 0, rotation: 0 },
                {
                    scale: 1.5,
                    opacity: 0.8,
                    duration: 0.5,
                    ease: 'power2.out',
                    rotation: 180
                }
            ).to(bgCircleRef.current, {
                scale: 1,
                opacity: 1,
                duration: 0.3,
                ease: 'power2.inOut'
            });

            // Top triangle - smooth entry
            tl.fromTo(
                topTriangleRef.current,
                {
                    y: -300,
                    opacity: 0,
                    rotationX: -90,
                    scale: 0.5
                },
                {
                    y: 0,
                    opacity: 1,
                    rotationX: 0,
                    scale: 1,
                    duration: 0.8,
                    ease: 'power3.out'
                },
                '-=0.3'
            );

            // Bottom triangle - smooth entry
            tl.fromTo(
                bottomTriangleRef.current,
                {
                    y: 300,
                    opacity: 0,
                    rotationX: 90,
                    scale: 0.5
                },
                {
                    y: 0,
                    opacity: 1,
                    rotationX: 0,
                    scale: 1,
                    duration: 0.8,
                    ease: 'power3.out'
                },
                '-=0.7'
            );

            // Triangle pulse - subtle and smooth
            tl.to([topTriangleRef.current, bottomTriangleRef.current], {
                scale: 1.05,
                duration: 0.3,
                ease: 'power1.inOut',
                yoyo: true,
                repeat: 1
            });

            // Text letters - smooth stagger
            const letters = textRef.current.children;
            tl.fromTo(
                letters,
                {
                    opacity: 0,
                    y: 30,
                    scale: 0.8
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.5,
                    stagger: 0.06,
                    ease: 'power2.out'
                },
                '-=0.4'
            );

            // Logo float - smooth continuous motion
            gsap.to(logoContainerRef.current, {
                y: -8,
                duration: 2,
                ease: 'sine.inOut',
                yoyo: true,
                repeat: -1
            });

            // Background rotation - smooth continuous
            gsap.to(bgCircleRef.current, {
                rotation: 360,
                duration: 25,
                ease: 'none',
                repeat: -1
            });
        };

        document.body.appendChild(script);

        return () => {
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, []);

    return (
        <div style={loaderContainerStyle}>
            <div style={loaderContentStyle}>
                {/* Background Circle */}
                <div ref={bgCircleRef} style={bgCircleStyle}></div>

                {/* SVG Logo */}
                <div ref={logoContainerRef} style={logoContainerStyle}>
                    <svg width="100" height="100" viewBox="0 0 58 58" fill="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Bottom Triangle */}
                        <g ref={bottomTriangleRef}>
                            <path d="M22.3662 26.8975C21.8177 26.4435 20.9996 26.5485 20.584 27.127L7.76855 44.9619C7.18405 45.7754 7.76589 46.9092 8.76758 46.9092H43.1172C44.269 46.909 44.7884 45.4671 43.9014 44.7324L22.3672 26.8975H22.3662Z" fill="url(#paint0_radial_2716_10116)" />
                        </g>

                        {/* Top Triangle */}
                        <g ref={topTriangleRef}>
                            <path d="M14.084 10.8564C13.0074 10.9421 12.547 12.3176 13.4062 13.0293L34.9414 30.8643C35.4899 31.3183 36.308 31.2132 36.7236 30.6348L49.5391 12.7998C50.1236 11.9863 49.5417 10.8526 48.54 10.8525H14.1904L14.084 10.8564Z" fill="url(#paint0_radial_2716_10116)" />
                        </g>

                        {/* Border */}
                        <path d="M12.082 0.25H45.3887C51.9233 0.25 57.2207 5.54742 57.2207 12.082V45.3887C57.2207 51.9233 51.9233 57.2207 45.3887 57.2207H12.082C5.54742 57.2207 0.25 51.9233 0.25 45.3887V12.082C0.25 5.64959 5.38299 0.415995 11.7764 0.253906L12.082 0.25Z" stroke="white" strokeWidth="0.5" fill="none" style={{ mixBlendMode: 'soft-light' }} />

                        <defs>
                            <radialGradient id="paint0_radial_2716_10116" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(-10 -3.50001) rotate(45) scale(155.563)">
                                <stop stopColor="white" />
                                <stop offset="0.338025" stopColor="#63268D" />
                                <stop offset="0.667086" stopColor="#077F73" />
                            </radialGradient>
                        </defs>
                    </svg>
                </div>

                {/* Zevlo Text */}
                <div ref={textRef} style={textStyle}>
                    <span style={letterStyle}>Z</span>
                    <span style={letterStyle}>e</span>
                    <span style={letterStyle}>v</span>
                    <span style={letterStyle}>l</span>
                    <span style={letterStyle}>o</span>
                </div>
            </div>
        </div>
    );
};

// Inline Styles
const loaderContainerStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    zIndex: 9999,
};

const loaderContentStyle = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '25px',
};

const bgCircleStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    filter: 'blur(30px)',
    zIndex: 0,
};

const logoContainerStyle = {
    position: 'relative',
    zIndex: 1,
    width: '100px',
    height: '100px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
};

const textStyle = {
    display: 'flex',
    gap: '3px',
    fontSize: '36px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: 'Arial, sans-serif',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    zIndex: 1,
};

const letterStyle = {
    display: 'inline-block',
};

export default Loader;