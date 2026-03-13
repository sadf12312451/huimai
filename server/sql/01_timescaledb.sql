CREATE EXTENSION IF NOT EXISTS timescaledb;

SELECT create_hypertable('vital_sign_raw', 'time', chunk_time_interval => INTERVAL '1 day', migrate_data => true);
