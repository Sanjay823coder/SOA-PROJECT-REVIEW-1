package com.bistrobyte.gateway;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Set;

@Component
public class JwtGatewayFilter implements GlobalFilter, Ordered {
 @Value("${app.jwt.secret}") private String secret;
 private static final Set<String> PUBLIC_PATHS=Set.of("/api/auth/login","/api/menu");
 @Override public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
  String path=exchange.getRequest().getURI().getPath();
  if(PUBLIC_PATHS.contains(path)||path.startsWith("/actuator"))return chain.filter(exchange);
  String header=exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
  if(header==null||!header.startsWith("Bearer "))return reject(exchange,HttpStatus.UNAUTHORIZED);
  try {
   SecretKey key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
   Claims claims=Jwts.parser().verifyWith(key).build().parseSignedClaims(header.substring(7)).getPayload();
   String role=claims.get("role",String.class);
   if(path.startsWith("/api/menu")&&!Set.of("ADMIN").contains(role))return reject(exchange,HttpStatus.FORBIDDEN);
   if(path.contains("/status")&&!Set.of("ADMIN","KITCHEN_STAFF").contains(role))return reject(exchange,HttpStatus.FORBIDDEN);
   return chain.filter(exchange.mutate().request(exchange.getRequest().mutate().header("X-Auth-User",claims.getSubject()).header("X-Auth-Role",role).build()).build());
  } catch(Exception ex){return reject(exchange,HttpStatus.UNAUTHORIZED);}
 }
 private Mono<Void> reject(ServerWebExchange e,HttpStatus status){e.getResponse().setStatusCode(status);return e.getResponse().setComplete();}
 @Override public int getOrder(){return -1;}
}
