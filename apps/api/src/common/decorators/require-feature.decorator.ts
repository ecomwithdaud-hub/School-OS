import { SetMetadata } from '@nestjs/common';
import { FeatureModule } from '@school-os/shared-types';

export const FEATURE_MODULE_KEY = 'required_feature_module';
export const RequireFeature = (module: FeatureModule) =>
  SetMetadata(FEATURE_MODULE_KEY, module);
