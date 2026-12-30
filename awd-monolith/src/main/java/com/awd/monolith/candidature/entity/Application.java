package com.awd.monolith.candidature.entity;

import com.awd.monolith.candidat.entity.Candidate;

import jakarta.persistence.*;

import java.time.LocalDate;

/** The Job service owns the referenced offer. Only its id is stored here. */
@Entity
@Table(name = "application",
        uniqueConstraints = @UniqueConstraint(name = "uk_application_candidate_job", columnNames = {"candidate_id", "job_id"}))
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "application_date", nullable = false)
    private LocalDate applicationDate;

    @Column(length = 2000)
    private String motivation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false)
    private Candidate candidate;

    @Column(name = "job_id", nullable = false)
    private Long jobId;

    public Application() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getApplicationDate() { return applicationDate; }
    public void setApplicationDate(LocalDate applicationDate) { this.applicationDate = applicationDate; }

    public String getMotivation() { return motivation; }
    public void setMotivation(String motivation) { this.motivation = motivation; }

    public Candidate getCandidate() { return candidate; }
    public void setCandidate(Candidate candidate) { this.candidate = candidate; }

    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
}
