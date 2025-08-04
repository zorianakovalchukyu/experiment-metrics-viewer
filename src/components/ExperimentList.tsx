import React from "react";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import styles from "./ExperimentList.module.css";

type Props = {
  data: Record<string, any>;
  selectedExperiments: string[];
  toggleExperiment: (id: string) => void;
};

const ExperimentList: React.FC<Props> = ({
  data,
  selectedExperiments,
  toggleExperiment,
}) => {
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Експерименти:</h3>
      <div>
        {Object.keys(data).map((id) => {
          const isVisible = selectedExperiments.includes(id);
          return (
            <div
              key={id}
              title={id}
              className={`${styles.listItem} ${
                isVisible ? styles.listItemActive : ""
              }`}
              onClick={() => toggleExperiment(id)}
            >
              <span>{id}</span>
              {isVisible ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExperimentList;
