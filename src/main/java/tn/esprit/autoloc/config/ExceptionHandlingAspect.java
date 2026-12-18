package tn.esprit.autoloc.config;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterThrowing;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

@Slf4j
@Aspect
@Component
public class ExceptionHandlingAspect {

    @AfterThrowing(pointcut = "execution(* tn.esprit.autoloc.service.*.*(..))", throwing = "exception")
    public void gererException(JoinPoint joinPoint, Exception exception) {
        log.error("Exception dans la méthode : {}", joinPoint.getSignature().getName());
        log.error("Type de l'exception : {}", exception.getClass().getName());
        log.error("Message de l'erreur : {}", exception.getMessage());
    }
}
