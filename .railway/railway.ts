import { defineRailway, github, postgres, project, service, volume } from "railway/iac";

export default defineRailway(() => {
  const Postgres = postgres("Postgres", { region: "iad", volume: { allowOnlineResize: true, region: "iad", sizeMB: 500 } });
  Postgres.deploy = { multiRegionConfig: { iad: { numReplicas: 1 } } };
  Postgres.networking = { privateNetworkEndpoint: "postgres" };
  const fitaiVolume = volume("fitai-volume", { alerts: { usage: { "100": {}, "80": {}, "95": {} } }, allowOnlineResize: true, region: "iad", sizeMB: 500 });
  const postgresVolume = volume("postgres-volume", { alerts: { usage: { "100": {}, "80": {}, "95": {} } }, allowOnlineResize: true, region: "iad", sizeMB: 500 });
  const fitai = service("fitai", {
    source: github("fitai-project/fitai", { branch: "dev", checkSuites: false }),
    build: {
      buildEnvironment: "V3",
      builder: "RAILPACK",
      // Front (vite build → dist/) puis dépendances de l'API seules.
      buildCommand: "npm run build && npm ci --prefix api --omit=dev",
    },
    deploy: {
      // db/init.js crée le schéma si la base est vide, puis lance Express.
      startCommand: "npm --prefix api start",
      healthcheckPath: "/api/health",
      restartPolicyType: "ON_FAILURE",
    },
    replicas: { "iad": 1 },
    volumeMounts: { "/data": fitaiVolume },
  });

  return project("extraordinary-miracle", {
    variables: { managed: false },
    resources: [fitai, Postgres, fitaiVolume, postgresVolume],
  });
});
