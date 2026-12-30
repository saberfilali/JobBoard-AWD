CREATE TABLE address (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    street       VARCHAR(150) NOT NULL,
    house_number VARCHAR(10)  NOT NULL,
    zip_code     VARCHAR(10)  NOT NULL,
    CONSTRAINT pk_address PRIMARY KEY (id)
) ENGINE = InnoDB;

CREATE TABLE candidate (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    firstname  VARCHAR(50)  NOT NULL,
    lastname   VARCHAR(50)  NOT NULL,
    email      VARCHAR(150) NOT NULL,
    address_id BIGINT       NULL,
    CONSTRAINT pk_candidate PRIMARY KEY (id),
    CONSTRAINT uk_candidate_email UNIQUE (email),
    CONSTRAINT uk_candidate_address UNIQUE (address_id),
    CONSTRAINT fk_candidate_address FOREIGN KEY (address_id)
        REFERENCES address (id)
        ON DELETE SET NULL
) ENGINE = InnoDB;

CREATE TABLE application (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    application_date DATE          NOT NULL,
    motivation       VARCHAR(2000) NULL,
    candidate_id     BIGINT        NOT NULL,
    job_id           BIGINT        NOT NULL,
    CONSTRAINT pk_application PRIMARY KEY (id),
    CONSTRAINT uk_application_candidate_job UNIQUE (candidate_id, job_id),
    CONSTRAINT fk_application_candidate FOREIGN KEY (candidate_id)
        REFERENCES candidate (id)
        ON DELETE RESTRICT
) ENGINE = InnoDB;

INSERT INTO address (street, house_number, zip_code) VALUES
  ('Avenue Habib Bourguiba', '12', '1001'),
  ('Rue de Marseille',       '5',  '1000'),
  ('Rue du Lac Leman',       '27', '1053');

INSERT INTO candidate (firstname, lastname, email, address_id) VALUES
  ('Amine', 'Ben Salah', 'amine.bensalah@example.com', 1),
  ('Sarra', 'Trabelsi',  'sarra.trabelsi@example.com', 2),
  ('Yassine', 'Gharbi',  'yassine.gharbi@example.com', 3),
  ('Lina', 'Mansour',    'lina.mansour@example.com',   NULL);

INSERT INTO application (application_date, motivation, candidate_id, job_id) VALUES
  ('2026-09-12', 'Two years of experience with Spring Boot and REST APIs.', 1, 1),
  ('2026-09-14', 'Passionate about front-end development with Angular.',    2, 2),
  ('2026-09-15', 'Interested in backend development as well.',              2, 1),
  ('2026-09-20', 'Strong SQL skills and Power BI certification.',           3, 3),
  ('2026-09-22', 'Hands-on experience with Docker and GitHub Actions.',     1, 5);
