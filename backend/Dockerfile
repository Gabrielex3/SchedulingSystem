FROM maven:3.9-eclipse-temurin-21 AS api-build
WORKDIR /build
COPY pom.xml .
ARG MP_SDK_VERSION=3.7.0
COPY src src
RUN mvn -B -Dmercadopago.version=${MP_SDK_VERSION} package

FROM eclipse-temurin:21-jre AS api
WORKDIR /app
COPY --from=api-build /build/target/system-*.jar app.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
