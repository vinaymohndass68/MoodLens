import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Detection, Emotion } from '../types';

interface CameraFeedProps {
  isCameraOn: boolean;
  onDetectionChange: (detection: Detection | null) => void;
  facingMode: 'user' | 'environment';
}

const emotions = Object.values(Emotion);
const boxColors = ['#4ade80', '#60a5fa', '#facc15', '#f87171', '#c084fc']; // green, blue, yellow, red, purple


const CameraFeed: React.FC<CameraFeedProps> = ({ isCameraOn, onDetectionChange, facingMode }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>();
  const detectionIntervalId = useRef<number>();
  const [currentDetections, setCurrentDetections] = useState<Detection[]>([]);

  const drawDetections = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      currentDetections.forEach((detection, index) => {
        const { box, emotion, confidence } = detection;
        const color = boxColors[index % boxColors.length];
        
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.strokeRect(box.x, box.y, box.width, box.height);

        ctx.fillStyle = color;
        ctx.font = '20px sans-serif';

        const visualLabel = `${emotion} (${confidence.toFixed(0)}%)`;
        
        const visualMetrics = ctx.measureText(visualLabel);
        const labelWidth = visualMetrics.width;
        const labelHeight = 30;

        ctx.fillRect(box.x, box.y - labelHeight, labelWidth + 20, labelHeight);
        
        ctx.fillStyle = '#000';
        ctx.fillText(visualLabel, box.x + 10, box.y - 8);
      });
      
      animationFrameId.current = requestAnimationFrame(drawDetections);
    }
  }, [currentDetections]);

  const simulateDetection = useCallback(() => {
      const video = videoRef.current;
      if (!video || !isCameraOn || video.videoWidth === 0) {
          onDetectionChange(null);
          setCurrentDetections([]);
          return;
      };

      const numberOfFaces = Math.floor(Math.random() * 4); // 0 to 3 faces
      const newDetections: Detection[] = [];

      for (let i = 0; i < numberOfFaces; i++) {
        const emotion = emotions[Math.floor(Math.random() * emotions.length)];
        const confidence = 75 + Math.random() * 23;
        
        const boxWidth = video.videoWidth * (0.25 + Math.random() * 0.15);
        const boxHeight = video.videoHeight * (0.35 + Math.random() * 0.15);
        const boxX = (video.videoWidth - boxWidth) * Math.random();
        const boxY = (video.videoHeight - boxHeight) * Math.random();

        newDetections.push({
            id: Date.now() + i,
            emotion,
            confidence,
            box: { x: boxX, y: boxY, width: boxWidth, height: boxHeight }
        });
      }

      setCurrentDetections(newDetections);
      onDetectionChange(newDetections.length > 0 ? newDetections[0] : null);

  }, [isCameraOn, onDetectionChange]);

  useEffect(() => {
    async function setupCamera() {
      if (isCameraOn && videoRef.current) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: facingMode },
          });
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (videoRef.current) videoRef.current.play();
            animationFrameId.current = requestAnimationFrame(drawDetections);
            if(detectionIntervalId.current) clearInterval(detectionIntervalId.current);
            detectionIntervalId.current = window.setInterval(simulateDetection, 2500);
          };
        } catch (err) {
          console.error("Error accessing camera:", err);
        }
      } else {
        if(videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        if (detectionIntervalId.current) clearInterval(detectionIntervalId.current);
        setCurrentDetections([]);
        onDetectionChange(null);
      }
    }
    setupCamera();

    return () => {
        if(videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      if (detectionIntervalId.current) clearInterval(detectionIntervalId.current);
    };
  }, [isCameraOn, facingMode, drawDetections, simulateDetection, onDetectionChange]);

  return (
    <div className="relative w-full aspect-video bg-gray-800 rounded-lg overflow-hidden shadow-lg">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        autoPlay
        playsInline
        muted
      />
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
    </div>
  );
};

export default CameraFeed;