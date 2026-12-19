import { APIRequestContext } from "@playwright/test";
import { RepoController } from "../controllers/RepoController";
import { OrgController } from "../controllers/OrgController";
import { UserController } from "../controllers/UserController";
import { IssueController } from "../controllers/IssueController";
import { LabelController } from "../controllers/LabelController";
import { MilestoneController } from "../controllers/MilestoneController";

/** Single entry point to all API controllers: api.repoController.createRepo(...) */
export class Api {
  public readonly repoController: RepoController;
  public readonly orgController: OrgController;
  public readonly userController: UserController;
  public readonly issueController: IssueController;
  public readonly labelController: LabelController;
  public readonly milestoneController: MilestoneController;

  constructor(request: APIRequestContext) {
    this.repoController = new RepoController(request);
    this.orgController = new OrgController(request);
    this.userController = new UserController(request);
    this.issueController = new IssueController(request);
    this.labelController = new LabelController(request);
    this.milestoneController = new MilestoneController(request);
  }
}
