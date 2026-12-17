import config from 'config';
import { get } from 'lodash';

type ServiceConfig = string | { functionName: string };

const DEFAULT_STAGE = 'dev';

/** Returns name of the lambda function configured for the service. */
const getFunctionName = (serviceName: string): string => {
  const serviceKey = `services.${serviceName}`;
  const serviceConfig = config.get<ServiceConfig>(serviceKey);

  const isBaseName = typeof serviceConfig === 'string';

  if (!isBaseName) {
    return config.get<string>(`${serviceKey}.functionName`);
  }

  const stage = get(process.env, 'NODE_APP_INSTANCE', DEFAULT_STAGE);

  return `${serviceConfig}-${stage}`;
};

export default getFunctionName;
