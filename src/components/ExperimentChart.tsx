import React, { useState, useMemo, ChangeEvent } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { DataForDisplaying } from "./FileUpload";
import styles from "./ExperimentChart.module.css";
import ExperimentList from "./ExperimentList";
import MetricSelector from "./MetricSelector";

type ChartLine = {
  name: string;
  valuesByStep: Map<number, number>;
  color: string;
};

const ExperimentChart = ({ data }: { data: DataForDisplaying }) => {
  const [selectedExperiments, setSelectedExperiments] = useState<string[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [maxSteps, setMaxSteps] = useState<number | "all">("all");

  const allMetrics = useMemo(() => {
    const metricSet = new Set<string>();
    Object.values(data).forEach((metrics) =>
      Object.keys(metrics).forEach((metric) => metricSet.add(metric))
    );
    return Array.from(metricSet);
  }, [data]);

  const chartLines = useMemo<ChartLine[]>(() => {
    const lines: ChartLine[] = [];

    selectedExperiments.forEach((expId) => {
      selectedMetrics.forEach((metric) => {
        const rawPoints = data?.[expId]?.[metric];
        if (!rawPoints) return;

        const valuesByStep = new Map<number, number>();
        for (const { step, value } of rawPoints) {
          if (typeof value === "number" && !isNaN(value)) {
            valuesByStep.set(step, value);
          }
        }

        let entries = Array.from(valuesByStep.entries()).sort(
          (a, b) => a[0] - b[0]
        );

        if (typeof maxSteps === "number") {
          entries = entries.slice(0, maxSteps);
        }

        const limitedValues = new Map<number, number>(entries);

        lines.push({
          name: `${expId}: ${metric}`,
          valuesByStep: limitedValues,
          color: stringToColor(`${expId}-${metric}`),
        });
      });
    });

    return lines;
  }, [selectedExperiments, selectedMetrics, data, maxSteps]);

  const mergedData = useMemo(() => {
    const stepMap = new Map<number, any>();

    chartLines.forEach(({ name, valuesByStep }) => {
      valuesByStep.forEach((value, step) => {
        if (!stepMap.has(step)) {
          stepMap.set(step, { step });
        }
        stepMap.get(step)[name] = value;
      });
    });

    return Array.from(stepMap.values()).sort((a, b) => a.step - b.step);
  }, [chartLines]);

  const handleMaxStepsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setMaxSteps(val === "all" ? "all" : Number(val));
  };

  const toggleExperiment = (id: string) => {
    setSelectedExperiments((prev) =>
      prev.includes(id) ? prev.filter((expId) => expId !== id) : [...prev, id]
    );
  };

  const toggleMetric = (metric: string) => {
    setSelectedMetrics((prev) =>
      prev.includes(metric)
        ? prev.filter((m) => m !== metric)
        : [...prev, metric]
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.leftPanel}>
        <ExperimentList
          data={data}
          selectedExperiments={selectedExperiments}
          toggleExperiment={toggleExperiment}
        />
      </div>

      <div className={styles.chartSection}>
        <MetricSelector
          metrics={allMetrics}
          selectedMetrics={selectedMetrics}
          onToggle={toggleMetric}
        />

        <label className={styles.stepSelector}>
          <span className={styles.stepLabel}>Max steps:</span>
          <select
            value={maxSteps}
            onChange={handleMaxStepsChange}
            className={styles.stepSelect}
          >
            <option value={100}>First 100 steps</option>
            <option value={500}>First 500 steps</option>
            <option value={1000}>First 1000 steps</option>
            <option value="all">All steps</option>
          </select>
        </label>

        <LineChart width={1000} height={500} data={mergedData}>
          <XAxis dataKey="step" />
          <YAxis />
          <Tooltip />
          <Legend />
          {chartLines.map(({ name, color }) => (
            <Line
              key={name}
              dataKey={name}
              name={name}
              stroke={color}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </div>
    </div>
  );
};

function stringToColor(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color =
    "#" +
    ((hash >> 24) & 0xff).toString(16).padStart(2, "0") +
    ((hash >> 16) & 0xff).toString(16).padStart(2, "0") +
    ((hash >> 8) & 0xff).toString(16).padStart(2, "0");
  return color.slice(0, 7);
}

export default ExperimentChart;
