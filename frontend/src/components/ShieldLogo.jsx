import { useId } from "react";

export default function ShieldLogo({ size = 28, className = "" }) {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const gradId = `salamaShieldGrad-${uid}`;

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 64 64"
            width={size}
            height={size}
            className={className}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0284c7" />
                    <stop offset="55%" stopColor="#0369a1" />
                    <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
            </defs>
            <path
                d="M32 2 L60 11 V31 C60 47.5 48.2 58.6 32 62 C15.8 58.6 4 47.5 4 31 V11 Z"
                fill={`url(#${gradId})`}
                stroke="#7dd3fc"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <path
                d="M18.5 33 L27.5 42 L46.5 22.5"
                fill="none"
                stroke="#ffffff"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}