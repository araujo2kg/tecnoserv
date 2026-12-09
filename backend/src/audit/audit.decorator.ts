import { SetMetadata } from '@nestjs/common';

export const auditRoute = Symbol('audit-route');
export const Audited = () => SetMetadata(auditRoute, true);
