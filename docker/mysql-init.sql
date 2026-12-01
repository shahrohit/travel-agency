-- Runs once when the MySQL volume is first created.
ALTER USER 'travel'@'%' IDENTIFIED WITH mysql_native_password BY 'travelpassword';
FLUSH PRIVILEGES;
