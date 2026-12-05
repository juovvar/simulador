# compilacion con JDK 21 y el Maven Wrapper del repositorio (misma version de Maven que en local y en CI)
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn ./.mvn
COPY mvnw pom.xml ./
COPY src ./src
# chmod por si el contexto viene de Windows sin bit de ejecucion; las pruebas corren en CI
RUN chmod +x mvnw && ./mvnw -B package -DskipTests

# ejecucion con JRE 21
FROM eclipse-temurin:21-jre

# usuario sin privilegios para ejecutar la aplicacion
RUN groupadd --system app && useradd --system --gid app --no-create-home --shell /usr/sbin/nologin app

WORKDIR /app
# el jar queda propiedad de root: el proceso puede leerlo pero no modificarlo
COPY --from=build /app/target/simulador-app.jar simulador-app.jar

USER app

EXPOSE 8080
# heap acotado al limite del contenedor y reinicio limpio ante falta de memoria
CMD ["java", "-XX:MaxRAMPercentage=75", "-XX:+ExitOnOutOfMemoryError", "-jar", "simulador-app.jar"]
