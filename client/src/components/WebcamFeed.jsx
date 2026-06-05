import { useCallback, useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

const MODEL_URL = "/models";
const DETECTION_INTERVAL_MS = 2000;
const SUSPICIOUS_OBJECTS = new Set([
  "cell phone",
  "laptop",
  "tv",
  "remote",
]);

function WebcamFeed({ isActive }) {
  const videoRef = useRef(null);
  const intervalRef = useRef(null);
  const streamRef = useRef(null);
  const objectModelRef = useRef(null);
  const statsRef = useRef({
    totalFocus: 0,
    samples: 0,
  });

  const [emotion, setEmotion] = useState("Waiting");
  const [currentFocus, setCurrentFocus] = useState(0);
  const [averageFocus, setAverageFocus] = useState(0);
  const [faceCount, setFaceCount] = useState(0);
  const [sampleCount, setSampleCount] = useState(0);
  const [detectedObjects, setDetectedObjects] = useState([]);
  const [integrityWarnings, setIntegrityWarnings] = useState([]);
  const [cameraError, setCameraError] = useState("");
  const [modelStatus, setModelStatus] = useState("Idle");
  const [deviceModelStatus, setDeviceModelStatus] = useState("Idle");

  const resetMetrics = useCallback(() => {
    statsRef.current = {
      totalFocus: 0,
      samples: 0,
    };
    setEmotion("Waiting");
    setCurrentFocus(0);
    setAverageFocus(0);
    setFaceCount(0);
    setSampleCount(0);
    setDetectedObjects([]);
    setIntegrityWarnings([]);
  }, []);

  const stopVideo = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startVideo = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraError("");
    } catch (error) {
      console.error(error);
      setCameraError("Camera permission is required for interview monitoring.");
      setEmotion("Camera unavailable");
      setCurrentFocus(0);
    }
  }, []);

  const loadModels = useCallback(async () => {
    setModelStatus("Loading face monitor...");
    setDeviceModelStatus("Loading device detector...");

    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);

      setModelStatus("Face monitoring active");
    } catch (error) {
      console.error("Face model load failed:", error);
      setModelStatus("Face monitoring unavailable");
      return false;
    }

    try {
      if (!objectModelRef.current) {
        objectModelRef.current = await cocoSsd.load();
      }

      setDeviceModelStatus("Device detection active");
    } catch (error) {
      console.warn("Device model load failed:", error);
      setDeviceModelStatus("Device detection unavailable");
    }

    return true;
  }, []);

  const updateFocusStats = useCallback((focusScore) => {
    statsRef.current.totalFocus += focusScore;
    statsRef.current.samples += 1;

    const nextAverage = Math.round(
      statsRef.current.totalFocus / statsRef.current.samples
    );

    setCurrentFocus(focusScore);
    setAverageFocus(nextAverage);
    setSampleCount(statsRef.current.samples);
  }, []);

  const detectFrame = useCallback(async () => {
    if (!videoRef.current || videoRef.current.readyState < 2) {
      return;
    }

    const faceDetections = await faceapi
      .detectAllFaces(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions()
      )
      .withFaceExpressions();

    const warnings = [];
    setFaceCount(faceDetections.length);

    if (faceDetections.length === 0) {
      warnings.push("No face detected");
      setEmotion("No face");
      updateFocusStats(0);
    } else if (faceDetections.length > 1) {
      warnings.push("Multiple faces detected");
      setEmotion("Multiple faces");
      updateFocusStats(0);
    } else {
      const detection = faceDetections[0];
      const expressions = detection.expressions;
      const dominantEmotion = Object.entries(expressions).sort(
        (a, b) => b[1] - a[1]
      )[0]?.[0] || "neutral";
      const detectionConfidence = detection.detection.score || 0;
      const focusScore = Math.round(
        Math.min(
          100,
          (
            (expressions.neutral || 0) * 0.65 +
            (expressions.happy || 0) * 0.25 +
            detectionConfidence * 0.1
          ) * 100
        )
      );

      setEmotion(dominantEmotion);
      updateFocusStats(focusScore);
    }

    if (objectModelRef.current) {
      try {
        const predictions = await objectModelRef.current.detect(videoRef.current);
        const suspiciousObjects = predictions
          .filter(
            (prediction) =>
              prediction.score >= 0.55 &&
              SUSPICIOUS_OBJECTS.has(prediction.class)
          )
          .map((prediction) => prediction.class);

        const uniqueObjects = [...new Set(suspiciousObjects)];
        setDetectedObjects(uniqueObjects);

        if (uniqueObjects.length > 0) {
          warnings.push(`Suspicious object: ${uniqueObjects.join(", ")}`);
        }
      } catch (error) {
        console.warn("Device detection failed:", error);
        objectModelRef.current = null;
        setDeviceModelStatus("Device detection unavailable");
      }
    }

    setIntegrityWarnings(warnings);
  }, [updateFocusStats]);

  const startMonitoring = useCallback(async () => {
    stopVideo();
    resetMetrics();
    await startVideo();
    const faceModelsReady = await loadModels();

    if (!faceModelsReady) {
      return;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(detectFrame, DETECTION_INTERVAL_MS);
  }, [detectFrame, loadModels, resetMetrics, startVideo, stopVideo]);

  useEffect(() => {
    if (!isActive) {
      stopVideo();
      // Resetting monitor state is part of synchronizing with camera shutdown.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      resetMetrics();
      setModelStatus("Idle");
      setDeviceModelStatus("Idle");
      return undefined;
    }

    startMonitoring();

    return () => {
      stopVideo();
    };
  }, [isActive, resetMetrics, startMonitoring, stopVideo]);

  return (
    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 shadow-lg">
      <h2 className="text-xl font-bold text-cyan-400 mb-4 text-center">
        Interview Monitor
      </h2>

      <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
        {isActive ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-56 object-cover"
          />
        ) : (
          <div className="flex h-56 items-center justify-center px-4 text-center text-sm text-slate-400">
            Camera starts after questions are generated.
          </div>
        )}
      </div>

      {cameraError && (
        <p className="mt-3 text-sm text-amber-300">
          {cameraError}
        </p>
      )}

      <div className="mt-4 bg-slate-800 rounded-lg p-3">
        <h3 className="text-lg font-bold text-green-400">Status</h3>
        <p className="text-slate-200 capitalize mt-1">{emotion}</p>
        <p className="text-xs text-slate-500 mt-1">{modelStatus}</p>
        <p className="text-xs text-slate-500 mt-1">{deviceModelStatus}</p>
      </div>

      <div className="mt-4 grid gap-3">
        <div className="bg-slate-800 rounded-lg p-3">
          <h3 className="text-lg font-bold text-yellow-400">Current Focus</h3>
          <p className="text-slate-200 mt-1">{currentFocus}%</p>
          <div className="w-full bg-slate-700 h-3 rounded-full mt-3">
            <div
              className="bg-yellow-400 h-3 rounded-full transition-all duration-500"
              style={{ width: `${currentFocus}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-3">
          <h3 className="text-lg font-bold text-cyan-400">Average Focus</h3>
          <p className="text-slate-200 mt-1">{averageFocus}%</p>
          <p className="text-xs text-slate-500 mt-1">
            Based on {sampleCount} monitoring samples
          </p>
        </div>

        <div className="bg-slate-800 rounded-lg p-3">
          <h3 className="text-lg font-bold text-purple-400">Integrity</h3>
          <p className="text-slate-200 mt-1">Faces: {faceCount}</p>
          <p className="text-slate-200 mt-1">
            Devices: {
              deviceModelStatus === "Device detection active"
                ? detectedObjects.join(", ") || "None detected"
                : "Detection unavailable"
            }
          </p>
          {integrityWarnings.length > 0 ? (
            <ul className="mt-3 space-y-1 text-sm text-red-300">
              {integrityWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-green-300">
              No interview integrity warning
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default WebcamFeed;
