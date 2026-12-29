package com.awd.gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class GatewayRoutesConfiguration {

    @Bean
    RouteLocator jobBoardRoutes(
            RouteLocatorBuilder builder,
            @Value("${awd.gateway.candidate-uri:lb://candidat}") String candidateUri,
            @Value("${awd.gateway.job-uri:lb://job}") String jobUri) {
        return builder.routes()
                .route("job-applications", r -> r.path("/api/jobs/*/applications", "/jobs/*/applications")
                        .filters(f -> f.rewritePath("^/jobs/", "/api/jobs/")).uri(candidateUri))
                .route("job-api", r -> r.path("/api/jobs", "/api/jobs/**", "/api/categories", "/api/categories/**").uri(jobUri))
                .route("candidate-api", r -> r.path("/api/candidates/**", "/api/applications/**", "/api/addresses/**").uri(candidateUri))
                .route("meetings", r -> r.path("/api/meetings/**").uri("lb://meeting"))
                .route("notifications", r -> r.path("/api/notifications/**").uri("lb://notification"))
                .route("candidates-root", route -> route.path("/candidat")
                        .filters(filters -> filters.setPath("/api/candidates"))
                        .uri(candidateUri))
                .route("candidates", route -> route.path("/candidat/**")
                        .filters(filters -> filters.stripPrefix(1).prefixPath("/api/candidates"))
                        .uri(candidateUri))
                .route("jobs-root", route -> route.path("/jobs")
                        .filters(filters -> filters.setPath("/api/jobs"))
                        .uri(jobUri))
                .route("jobs", route -> route.path("/jobs/**")
                        .filters(filters -> filters.stripPrefix(1).prefixPath("/api/jobs"))
                        .uri(jobUri))
                .route("applications-root", route -> route.path("/candidature")
                        .filters(filters -> filters.setPath("/api/applications"))
                        .uri(candidateUri))
                .route("applications", route -> route.path("/candidature/**")
                        .filters(filters -> filters.stripPrefix(1).prefixPath("/api/applications"))
                        .uri(candidateUri))
                .route("addresses-root", route -> route.path("/addresses")
                        .filters(filters -> filters.setPath("/api/addresses"))
                        .uri(candidateUri))
                .route("addresses", route -> route.path("/addresses/**")
                        .filters(filters -> filters.stripPrefix(1).prefixPath("/api/addresses"))
                        .uri(candidateUri))
                .route("categories-root", route -> route.path("/categories")
                        .filters(filters -> filters.setPath("/api/categories"))
                        .uri(jobUri))
                .route("categories", route -> route.path("/categories/**")
                        .filters(filters -> filters.stripPrefix(1).prefixPath("/api/categories"))
                        .uri(jobUri))
                .route("docs-candidates", route -> route.path("/docs/candidat")
                        .filters(filters -> filters.setPath("/v3/api-docs/1-candidat"))
                        .uri(candidateUri))
                .route("docs-jobs", route -> route.path("/docs/job")
                        .filters(filters -> filters.setPath("/v3/api-docs/2-job"))
                        .uri(jobUri))
                .route("docs-applications", route -> route.path("/docs/candidature")
                        .filters(filters -> filters.setPath("/v3/api-docs/3-candidature"))
                        .uri(candidateUri))
                .build();
    }
}
