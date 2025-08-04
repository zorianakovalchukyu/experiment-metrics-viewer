import React from "react";
import styles from "./MetricSelector.module.css";

type MetricSelectorProps = {
  metrics: string[];
  selectedMetrics: string[];
  onToggle: (metric: string) => void;
};

const MetricSelector: React.FC<MetricSelectorProps> = ({
  metrics,
  selectedMetrics,
  onToggle,
}) => {
  return (
    <div className={styles.container}>
      {metrics.map((metric) => (
        <label
          key={metric}
          className={`${styles.metricLabel} ${
            selectedMetrics.includes(metric) ? styles.selected : ""
          }`}
        >
          <input
            type="checkbox"
            value={metric}
            checked={selectedMetrics.includes(metric)}
            onChange={() => onToggle(metric)}
            className={styles.checkbox}
          />
          {metric}
        </label>
      ))}
    </div>
  );
};

export default MetricSelector;
