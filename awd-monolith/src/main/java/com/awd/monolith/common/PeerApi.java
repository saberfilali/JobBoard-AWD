package com.awd.monolith.common;

import com.awd.monolith.common.exception.ResourceNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;
import org.springframework.web.server.ResponseStatusException;

/** Time-bounded, synchronous reads between the two domain services. */
@Component
public class PeerApi {
    private final RestClient client;
    private final HttpServletRequest request;

    public PeerApi(HttpServletRequest request) {
        this.request = request;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000);
        factory.setReadTimeout(5000);
        this.client = RestClient.builder().requestFactory(factory).build();
    }

    public <T> T get(String base, String path, Long id, Class<T> type) {
        try {
            var call = client.get().uri(base + path, id);
            String auth = request.getHeader("Authorization");
            if (auth != null && auth.startsWith("Bearer ")) call.header("Authorization", auth);
            T body = call.retrieve().body(type);
            if (body == null) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY);
            return body;
        } catch (HttpClientErrorException.NotFound e) {
            if (path.startsWith("/api/jobs/")) throw new ResourceNotFoundException("Job", id);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY);
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Service distant indisponible");
        }
    }
}
