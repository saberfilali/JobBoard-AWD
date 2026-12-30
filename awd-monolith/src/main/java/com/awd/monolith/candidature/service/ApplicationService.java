package com.awd.monolith.candidature.service;

import com.awd.monolith.candidat.entity.Candidate;
import com.awd.monolith.candidat.service.CandidateService;
import com.awd.monolith.candidature.dto.ApplicationRequest;
import com.awd.monolith.candidature.dto.ApplicationResponse;
import com.awd.monolith.candidature.dto.ApplicationUpdateRequest;
import com.awd.monolith.candidature.entity.Application;
import com.awd.monolith.candidature.mapper.ApplicationMapper;
import com.awd.monolith.candidature.repository.ApplicationRepository;
import com.awd.monolith.common.exception.ConflictException;
import com.awd.monolith.common.exception.ResourceNotFoundException;
import com.awd.monolith.job.dto.JobResponse;
import com.awd.monolith.job.service.JobService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;


@Service
@Transactional
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final CandidateService candidateService;
    private final JobService jobService;
    private final com.awd.monolith.common.PeerApi peer;
    @org.springframework.beans.factory.annotation.Value("${peer.job:}")
    private String jobUrl;

    private JobResponse offer(Long id) {
        return jobUrl.isBlank() ? jobService.findById(id)
                : peer.get(jobUrl, "/api/jobs/{id}", id, JobResponse.class);
    }

    public ApplicationService(ApplicationRepository applicationRepository,
                              CandidateService candidateService,
                              JobService jobService, com.awd.monolith.common.PeerApi peer) {
        this.peer = peer;
        this.applicationRepository = applicationRepository;
        this.candidateService = candidateService;
        this.jobService = jobService;
    }

    /** Lists candidatures, optionally filtered by candidate and/or job. */
    @Transactional(readOnly = true)
    public List<ApplicationResponse> search(Long candidateId, Long jobId) {
        if (candidateId != null) {
            candidateService.getCandidate(candidateId); // 404 if unknown
        }
        if (jobId != null) {
            offer(jobId); // 404 if unknown
        }
        var cache = new java.util.HashMap<Long, JobResponse>();
        return applicationRepository.search(candidateId, jobId).stream()
                .map(a -> ApplicationMapper.toResponse(a, cache.computeIfAbsent(a.getJobId(), this::offer))).toList();
    }

    @Transactional(readOnly = true)
    public ApplicationResponse findById(Long id) {
        Application a = getApplication(id);
        return ApplicationMapper.toResponse(a, offer(a.getJobId()));
    }

    /**
     * Business rules:
     * - the candidate and the job must exist (404)
     * - the job must be available (409)
     * - a candidate cannot apply twice to the same job (409)
     */
    public ApplicationResponse create(ApplicationRequest request) {
        Candidate candidate = candidateService.getCandidate(request.candidateId());
        JobResponse job = offer(request.jobId());

        if (!job.available()) {
            throw new ConflictException("Job " + job.id() + " is not available anymore");
        }
        if (applicationRepository.existsByCandidateIdAndJobId(candidate.getId(), job.id())) {
            throw new ConflictException("Candidate " + candidate.getId() + " already applied to job " + job.id());
        }

        Application application = new Application();
        application.setCandidate(candidate);
        application.setJobId(job.id());
        application.setMotivation(request.motivation());
        application.setApplicationDate(request.applicationDate() != null ? request.applicationDate() : LocalDate.now());
        return ApplicationMapper.toResponse(applicationRepository.save(application), job);
    }

    public ApplicationResponse update(Long id, ApplicationUpdateRequest request) {
        Application application = getApplication(id);
        application.setMotivation(request.motivation());
        application.setApplicationDate(request.applicationDate());
        return ApplicationMapper.toResponse(application, offer(application.getJobId()));
    }

    public void delete(Long id) {
        applicationRepository.delete(getApplication(id));
    }

    private Application getApplication(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application", id));
    }
}
