-- Sample SQL
CREATE TABLE student (roll INT PRIMARY KEY, name VARCHAR(50), dept VARCHAR(10));
INSERT INTO student VALUES (1,'Sample Student','CSE');
SELECT dept, COUNT(*) FROM student GROUP BY dept;
