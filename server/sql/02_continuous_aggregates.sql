CREATE MATERIALIZED VIEW vital_sign_hourly
WITH (timescaledb.continuous) AS
SELECT
  time_bucket('1 hour', time) AS bucket,
  elderly_id,
  AVG(heart_rate) AS avg_heart_rate,
  MAX(heart_rate) AS max_heart_rate,
  MIN(heart_rate) AS min_heart_rate,
  AVG(breath_rate) AS avg_breath_rate,
  MAX(breath_rate) AS max_breath_rate,
  MIN(breath_rate) AS min_breath_rate,
  COUNT(*) FILTER (WHERE heart_rate_status != 'normal') AS abnormal_heart_count,
  COUNT(*) FILTER (WHERE breath_status != 'normal') AS abnormal_breath_count,
  COUNT(*) AS sample_count
FROM vital_sign_raw
GROUP BY bucket, elderly_id;

SELECT add_continuous_aggregate_policy('vital_sign_hourly',
  start_offset => INTERVAL '3 hours',
  end_offset => INTERVAL '1 hour',
  schedule_interval => INTERVAL '1 hour');

CREATE MATERIALIZED VIEW vital_sign_daily
WITH (timescaledb.continuous) AS
SELECT
  time_bucket('1 day', time) AS bucket,
  elderly_id,
  AVG(heart_rate) AS avg_heart_rate,
  MAX(heart_rate) AS max_heart_rate,
  MIN(heart_rate) AS min_heart_rate,
  AVG(breath_rate) AS avg_breath_rate,
  MAX(breath_rate) AS max_breath_rate,
  MIN(breath_rate) AS min_breath_rate,
  COUNT(*) FILTER (WHERE heart_rate_status != 'normal') AS abnormal_heart_count,
  COUNT(*) FILTER (WHERE breath_status != 'normal') AS abnormal_breath_count,
  COUNT(*) AS sample_count
FROM vital_sign_raw
GROUP BY bucket, elderly_id;

SELECT add_continuous_aggregate_policy('vital_sign_daily',
  start_offset => INTERVAL '3 days',
  end_offset => INTERVAL '1 day',
  schedule_interval => INTERVAL '1 day');
