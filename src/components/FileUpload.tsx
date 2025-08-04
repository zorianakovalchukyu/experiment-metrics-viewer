import React, { useEffect, useState } from "react";
import Papa, { ParseResult } from "papaparse";
import ExperimentChart from "./ExperimentChart";
import styles from "./FileUpload.module.css";

export type DataForDisplaying = {
  [experimentId: string]: {
    [metricName: string]: DataPoint[];
  };
};

export type DataPoint = {
  step: number;
  value: number;
};

type ParsedData = {
  experiment_id: string;
  metric_name: string;
  step: number;
  value: number;
};

const FileUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedData[] | null>(null);
  const [uniqueIds, setUniqueIds] = useState<string[]>([]);
  const [groupedExperiments, setGroupedExperiments] =
    useState<DataForDisplaying>({});
  const [selectedExperiments, setSelectedExperiments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (file) {
      handleParse(file);
    }
  }, [file]);

  useEffect(() => {
    if (parsedData) {
      const ids = Array.from(
        new Set(parsedData.map((item) => item.experiment_id))
      );
      setUniqueIds(ids);
      setSelectedExperiments(ids);
    }
  }, [parsedData]);

  useEffect(() => {
    const dataForDisplaying: DataForDisplaying = {};
    parsedData?.forEach((item) => {
      const experimentId = item.experiment_id;
      const metricName = item.metric_name;
      const step = Number(item.step);
      const value = Number(item.value);

      if (!dataForDisplaying[experimentId]) {
        dataForDisplaying[experimentId] = {};
      }
      if (!dataForDisplaying[experimentId][metricName]) {
        dataForDisplaying[experimentId][metricName] = [];
      }
      dataForDisplaying[experimentId][metricName].push({ step, value });
    });
    setGroupedExperiments(dataForDisplaying);
  }, [parsedData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;
    setFile(selectedFile);
  };

  const handleParse = (file: File) => {
    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      if (typeof e.target?.result === "string") {
        Papa.parse(e.target.result, {
          header: true,
          skipEmptyLines: true,
          complete: (results: ParseResult<any>) => {
            const cleanedData = results.data.map((row: any) => ({
              experiment_id: row.experiment_id,
              metric_name: row.metric_name,
              step: Number(row.step),
              value: Number(row.value),
            }));
            setParsedData(cleanedData);
            setIsLoading(false);
          },
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className={styles.wrapper}>
      <label className={styles.uploadLabel}>
        Upload CSV
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className={styles.hiddenInput}
        />
      </label>

      {file && (
        <p className={styles.selectedFile}>
          Selected file: <strong>{file.name}</strong>
        </p>
      )}

      {isLoading && (
        <p className={styles.loadingText}>Loading file, please wait...</p>
      )}

      {!isLoading && (
        <>
          {parsedData && parsedData.length > 0 ? (
            <div style={{ outline: "none" }} tabIndex={0}>
              <ExperimentChart
                data={selectedExperiments.reduce((acc, expId) => {
                  if (groupedExperiments[expId]) {
                    acc[expId] = groupedExperiments[expId];
                  }
                  return acc;
                }, {} as DataForDisplaying)}
              />
            </div>
          ) : (
            <div className={styles.instructionsBox}>
              <p className={styles.instructionsTitle}>Щоб побачити графік:</p>
              <ul className={styles.instructionsList}>
                <li>Завантажте CSV-файл</li>
                <li>
                  Файл має містити колонки: <code>experiment_id</code>,{" "}
                  <code>metric_name</code>, <code>step</code>,{" "}
                  <code>value</code>
                </li>
                <li>
                  Після завантаження оберіть експерименти та метрики для
                  відображення
                </li>
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FileUpload;
