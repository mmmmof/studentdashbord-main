import React, { ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  useScrollAnimation,
  useStaggeredAnimation,
} from "@/hooks/useScrollAnimation";

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  animation?:
    | "fade-up"
    | "fade-in"
    | "slide-left"
    | "slide-right"
    | "scale-in"
    | "bounce-in";
  delay?: number;
}

export function AnimatedSection({
  children,
  className,
  animation = "fade-up",
  delay = 0,
}: AnimatedSectionProps) {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  const animationClasses: Record<NonNullable<AnimatedSectionProps["animation"]>, string> = {
    "fade-up": "scroll-reveal",
    "fade-in": "scroll-reveal",
    "slide-left": "scroll-reveal-left",
    "slide-right": "scroll-reveal-right",
    "scale-in": "scroll-reveal",
    "bounce-in": "scroll-reveal",
  };

  return (
    <div
      ref={ref}
      className={cn(animationClasses[animation], isVisible && "revealed", className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

interface StaggeredListProps {
  children: ReactNode[];
  className?: string;
  itemClassName?: string;
  delay?: number;
}

export function StaggeredList({
  children,
  className,
  itemClassName,
  delay = 100,
}: StaggeredListProps) {
  const { ref, visibleItems } = useStaggeredAnimation(children.length, delay);

  return (
    <div ref={ref} className={className}>
      {children.map((child, index) => (
        <div
          key={index}
          className={cn(
            "transition-all duration-700 ease-out",
            visibleItems[index]
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-8 scale-95",
            itemClassName
          )}
          style={{ transitionDelay: `${index * 50}ms` }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}

interface CountUpProps {
  end: number;
  duration?: number;
  suffix?: string;
  className?: string;
  start?: number;
}

export function CountUp({
  end,
  duration = 2000,
  suffix = "",
  className,
  start = 0,
}: CountUpProps) {
  const [count, setCount] = useState(start);
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    let animationId: number;

    const animateCount = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);

      // Use easing function for smoother animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(easeOutQuart * (end - start) + start);
      setCount(currentCount);

      if (progress < 1) {
        animationId = requestAnimationFrame(animateCount);
      }
    };

    animationId = requestAnimationFrame(animateCount);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isVisible, end, duration, start]);

  return (
    <div ref={ref} className={className}>
      {count.toLocaleString()}
      {suffix}
    </div>
  );
}

interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
  delay?: number;
  showCursor?: boolean;
  onComplete?: () => void;
}

export function Typewriter({
  text,
  speed = 50,
  className,
  delay = 0,
  showCursor = true,
  onComplete,
}: TypewriterProps) {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  useEffect(() => {
    if (!isVisible || isComplete) return;

    const timeoutId = setTimeout(() => {
      if (currentIndex < text.length) {
        setDisplayText((prev) => prev + text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      } else if (!isComplete) {
        setIsComplete(true);
        onComplete?.();
      }
    }, delay + currentIndex * speed);

    return () => clearTimeout(timeoutId);
  }, [isVisible, currentIndex, text, speed, delay, isComplete, onComplete]);

  // Reset when text changes
  useEffect(() => {
    setDisplayText("");
    setCurrentIndex(0);
    setIsComplete(false);
  }, [text]);

  return (
    <div ref={ref} className={className}>
      {displayText}
      {showCursor && (
        <span className={cn("animate-pulse", isComplete && "opacity-50")}>|</span>
      )}
    </div>
  );
}

interface FloatingElementProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  intensity?: number;
  direction?: "up" | "down" | "left" | "right" | "diagonal";
}

export function FloatingElement({
  children,
  className,
  duration = 6000,
  intensity = 20,
  direction = "up",
}: FloatingElementProps) {
  const directionClasses = {
    up: "animate-float-up",
    down: "animate-float-down", 
    left: "animate-float-left",
    right: "animate-float-right",
    diagonal: "animate-float-diagonal",
  };

  return (
    <div
      className={cn(directionClasses[direction] || "animate-float", className)}
      style={
        {
          animationDuration: `${duration}ms`,
          "--float-intensity": `${intensity}px`,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  scale?: number;
  disabled?: boolean;
}

export function MagneticButton({
  children,
  className,
  intensity = 15,
  scale = 1.05,
  disabled = false,
}: MagneticButtonProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = (e.clientX - centerX) / (rect.width / 2);
    const deltaY = (e.clientY - centerY) / (rect.height / 2);

    setPosition({
      x: deltaX * intensity,
      y: deltaY * intensity,
    });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    if (!disabled) {
      setIsHovered(true);
    }
  };

  return (
    <div
      className={cn(
        "transition-transform duration-300 ease-out",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      style={{
        transform: `translate(${position.x}px, ${position.y}px) scale(${isHovered ? scale : 1})`,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
    >
      {children}
    </div>
  );
}

interface GlitchTextProps {
  text: string;
  className?: string;
  glitchIntensity?: number;
  glitchDuration?: number;
  glitchInterval?: number;
  colors?: {
    primary?: string;
    glitch1?: string;
    glitch2?: string;
  };
}

export function GlitchText({ 
  text, 
  className,
  glitchIntensity = 2,
  glitchDuration = 200,
  glitchInterval = 3000,
  colors = {
    primary: "text-primary",
    glitch1: "text-red-500",
    glitch2: "text-blue-500",
  }
}: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), glitchDuration);
    }, glitchInterval);

    return () => clearInterval(interval);
  }, [glitchDuration, glitchInterval]);

  return (
    <div className={cn("relative inline-block", isGlitching && "animate-pulse", className)}>
      <span className={isGlitching ? colors.primary : ""}>{text}</span>
      {isGlitching && (
        <>
          <span
            className={cn("absolute top-0 left-0 opacity-70", colors.glitch1)}
            style={{ transform: `translate(-${glitchIntensity}px, 0)` }}
          >
            {text}
          </span>
          <span
            className={cn("absolute top-0 left-0 opacity-70", colors.glitch2)}
            style={{ transform: `translate(${glitchIntensity}px, 0)` }}
          >
            {text}
          </span>
        </>
      )}
    </div>
  );
}