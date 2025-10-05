import { CompanySite } from 'src/database/schemas/company-site.schema';
import { Company } from 'src/database/schemas/company.schema';
import { Site } from 'src/database/schemas/site.schema';

export interface PopulatedCompanySite
  extends Omit<CompanySite, 'company' | 'site'> {
  company: Company;
  site: Site;
}
