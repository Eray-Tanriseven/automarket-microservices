FROM maven:3-eclipse-temurin-25 AS build
WORKDIR /workspace
COPY pom.xml .
RUN mvn -B -DskipTests dependency:go-offline
COPY src ./src
RUN mvn -B -DskipTests package
COPY healthcheck ./healthcheck
RUN mkdir -p /workspace/health-classes \
	&& javac -d /workspace/health-classes /workspace/healthcheck/Health.java \
	&& cp target/*-SNAPSHOT.jar /tmp/application.jar \
	&& java -Djarmode=tools -jar /tmp/application.jar extract --layers --destination /workspace/extracted

FROM eclipse-temurin:25-jre
WORKDIR /application
RUN groupadd --system --gid 10001 spring && useradd --system --uid 10001 --gid spring --home-dir /application --no-create-home --shell /usr/sbin/nologin spring
COPY --from=build --chown=spring:spring /workspace/extracted/dependencies/ ./
COPY --from=build --chown=spring:spring /workspace/extracted/spring-boot-loader/ ./
COPY --from=build --chown=spring:spring /workspace/extracted/snapshot-dependencies/ ./
COPY --from=build --chown=spring:spring /workspace/extracted/application/ ./
COPY --from=build --chown=spring:spring /workspace/health-classes/ /opt/health/
USER spring
EXPOSE 8083
ENTRYPOINT ["sh", "-c", "exec java -XX:MaxRAMPercentage=75.0 -XX:InitialRAMPercentage=50.0 $JAVA_OPTS -jar application.jar"]
