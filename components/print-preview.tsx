import styles from "./printing-landing.module.css";

/** Decorative document illustration; animation settles after one short print cycle. */
export function PrintPreview({ student = false }: { student?: boolean }) {
  return (
    <div className={styles.preview} aria-hidden="true">
      <svg viewBox="0 0 420 310" fill="none" focusable="false">
        <ellipse cx="211" cy="269" rx="153" ry="18" fill="#deebe7" />
        <rect x="91" y="105" width="239" height="134" rx="24" fill="#153a3c" />
        <rect x="108" y="121" width="205" height="61" rx="12" fill="#295052" />
        <rect x="131" y="150" width="160" height="24" rx="6" fill="#09282a" />
        <circle cx="299" cy="141" r="5" fill="#73d6bb" />
        <g className={styles.paper}>
          <path
            d="M146 36h101l29 30v103H146z"
            fill="white"
            stroke="#b8d0c9"
            strokeWidth="2"
          />
          <path
            d="M247 36v30h29"
            fill="#e6f2ee"
            stroke="#b8d0c9"
            strokeWidth="2"
          />
          <rect x="164" y="82" width="72" height="7" rx="3.5" fill="#0a7b70" />
          <rect x="164" y="101" width="91" height="4" rx="2" fill="#a3bcb5" />
          <rect x="164" y="114" width="77" height="4" rx="2" fill="#a3bcb5" />
          <rect x="164" y="131" width="25" height="20" rx="4" fill="#d9ece6" />
          <rect x="195" y="131" width="25" height="20" rx="4" fill="#fae6b9" />
          <rect x="226" y="131" width="25" height="20" rx="4" fill="#cde7ef" />
        </g>
        <rect
          x="120"
          y="187"
          width="181"
          height="58"
          rx="9"
          fill="#edf5f1"
          stroke="#b8d0c9"
          strokeWidth="2"
        />
        <path
          d="M142 203h93m-93 12h120m-120 12h77"
          stroke="#abc5bd"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g transform="rotate(-8 76 114)">
          <rect
            x="28"
            y="82"
            width="81"
            height="57"
            rx="12"
            fill="#fff"
            stroke="#bfd5ce"
          />
          <text
            x="68"
            y="116"
            textAnchor="middle"
            fill="#09695f"
            fontSize="18"
            fontFamily="sans-serif"
            fontWeight="700"
          >
            PDF
          </text>
        </g>
        <g transform="rotate(7 342 215)">
          <rect
            x="296"
            y="196"
            width="100"
            height="37"
            rx="18"
            fill="#e0f0e9"
            stroke="#b7d4c8"
          />
          <text
            x="346"
            y="220"
            textAnchor="middle"
            fill="#1a514a"
            fontSize="12"
            fontFamily="sans-serif"
            fontWeight="600"
          >
            {student ? "Notes & projects" : "Print · Copy"}
          </text>
        </g>
      </svg>
    </div>
  );
}
