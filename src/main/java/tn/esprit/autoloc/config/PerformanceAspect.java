package tn.esprit.autoloc.config;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

@Slf4j
@Aspect
@Component
public class PerformanceAspect {

    @Around("execution(* tn.esprit.autoloc.service.*.*(..))")
    public Object mesurerTempsExecution(ProceedingJoinPoint proceedingJoinPoint) throws Throwable {
        long debut = System.currentTimeMillis();
        Object resultat = proceedingJoinPoint.proceed();
        long duree = System.currentTimeMillis() - debut;
        String nomMethode = proceedingJoinPoint.getSignature().getName();
        log.info("Temps d'exécution de la méthode {} : {} ms", nomMethode, duree);
        if (duree > 1000) {
            log.warn("Attention : la méthode {} a dépassé 1000 ms ({} ms)", nomMethode, duree);
        }
        return resultat;
    }
}
