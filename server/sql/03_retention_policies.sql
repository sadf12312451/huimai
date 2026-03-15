SELECT add_retention_policy('vital_sign_raw', INTERVAL '90 days');

SELECT add_retention_policy('alerts', INTERVAL '2 years');

SELECT add_retention_policy('notifications', INTERVAL '1 year');
