export { Article } from './Article'
export { TextModel } from './Model'
export { Platform } from './Platform'
export { PublishLog } from './PublishLog'
export { WritingStyle } from './WritingStyle'
export { HotSearch } from './HotSearch'
export { TokenLog } from './TokenLog'
export { ArticleVersion } from './ArticleVersion'
export { ArticleType } from './ArticleType'
export { ImageModel } from './ImageModel'
export { ImageStyle } from './ImageStyle'
export { CreativeModel } from './CreativeModel'
export { PlatformAccount } from './PlatformAccount'
export { ArticlePlatform } from './ArticlePlatform'
export { User } from './User'
export { InviteCode } from './InviteCode'
export { CollaborativeDocument } from './CollaborativeDocument'
export { DocumentComment } from './DocumentComment'
export { DocumentVersion } from './DocumentVersion'
export { DocumentOperation } from './DocumentOperation'
export { Project } from './Project'
export { CodeSymbol } from './CodeSymbol'
export { Discussion } from './Discussion'
export { DiscussionParticipant } from './DiscussionParticipant'
export { DiscussionMessage } from './DiscussionMessage'
export { DiscussionTemplate } from './DiscussionTemplate'
export { DiscussionTemplateParticipant } from './DiscussionTemplateParticipant'
export { HtmlTemplate } from './HtmlTemplate'

import { Article } from './Article'
import { TextModel } from './Model'
import { Platform } from './Platform'
import { PublishLog } from './PublishLog'
import { WritingStyle } from './WritingStyle'
import { TokenLog } from './TokenLog'
import { ArticleVersion } from './ArticleVersion'
import { PlatformAccount } from './PlatformAccount'
import { ArticlePlatform } from './ArticlePlatform'
import { CollaborativeDocument } from './CollaborativeDocument'
import { DocumentComment } from './DocumentComment'
import { DocumentVersion } from './DocumentVersion'
import { DocumentOperation } from './DocumentOperation'
import { User } from './User'
import { Discussion } from './Discussion'
import { DiscussionParticipant } from './DiscussionParticipant'
import { DiscussionMessage } from './DiscussionMessage'
import { DiscussionTemplate } from './DiscussionTemplate'
import { DiscussionTemplateParticipant } from './DiscussionTemplateParticipant'

export function setupAssociations() {
  Article.belongsTo(TextModel, { foreignKey: 'model_id', as: 'model' })
  Article.belongsTo(WritingStyle, { foreignKey: 'style_id', as: 'style' })

  PublishLog.belongsTo(Article, { foreignKey: 'article_id' })
  PublishLog.belongsTo(Platform, { foreignKey: 'platform_id' })

  PlatformAccount.belongsTo(Platform, { foreignKey: 'platform_id', as: 'platform' })
  Platform.hasMany(PlatformAccount, { foreignKey: 'platform_id' })

  PublishLog.belongsTo(PlatformAccount, { foreignKey: 'account_id', as: 'account' })
  PlatformAccount.hasMany(PublishLog, { foreignKey: 'account_id' })

  TokenLog.belongsTo(Article, { foreignKey: 'article_id' })
  TokenLog.belongsTo(TextModel, { foreignKey: 'model_id' })

  ArticleVersion.belongsTo(Article, { foreignKey: 'article_id' })

  Article.hasMany(PublishLog, { foreignKey: 'article_id' })
  Article.hasMany(TokenLog, { foreignKey: 'article_id' })
  Article.hasMany(ArticleVersion, { foreignKey: 'article_id' })

  ArticlePlatform.belongsTo(Article, { foreignKey: 'article_id' })
  ArticlePlatform.belongsTo(Platform, { foreignKey: 'platform_id' })
  Article.hasMany(ArticlePlatform, { foreignKey: 'article_id' })
  Platform.hasMany(ArticlePlatform, { foreignKey: 'platform_id' })

  CollaborativeDocument.hasMany(DocumentComment, { foreignKey: 'doc_id' })
  CollaborativeDocument.hasMany(DocumentVersion, { foreignKey: 'doc_id' })
  CollaborativeDocument.hasMany(DocumentOperation, { foreignKey: 'doc_id' })
  CollaborativeDocument.belongsTo(User, { foreignKey: 'created_by', as: 'creator' })

  DocumentComment.belongsTo(CollaborativeDocument, { foreignKey: 'doc_id' })
  DocumentComment.belongsTo(User, { foreignKey: 'user_id', as: 'user' })
  DocumentComment.belongsTo(DocumentComment, { foreignKey: 'parent_id', as: 'parent' })
  DocumentComment.hasMany(DocumentComment, { foreignKey: 'parent_id', as: 'replies' })

  DocumentVersion.belongsTo(CollaborativeDocument, { foreignKey: 'doc_id' })
  DocumentVersion.belongsTo(User, { foreignKey: 'created_by', as: 'creator' })

  DocumentOperation.belongsTo(CollaborativeDocument, { foreignKey: 'doc_id' })
  DocumentOperation.belongsTo(User, { foreignKey: 'user_id', as: 'user' })
  DocumentOperation.belongsTo(DocumentComment, { foreignKey: 'comment_id', as: 'comment' })

  // Discussion associations
  Discussion.belongsTo(User, { foreignKey: 'user_id' })
  Discussion.hasMany(DiscussionParticipant, { foreignKey: 'discussion_id', as: 'participants' })
  Discussion.hasMany(DiscussionMessage, { foreignKey: 'discussion_id', as: 'messages' })
  Discussion.belongsTo(Discussion, { foreignKey: 'parent_discussion_id', as: 'parentDiscussion' })
  Discussion.hasMany(Discussion, { foreignKey: 'parent_discussion_id', as: 'forks' })

  DiscussionParticipant.belongsTo(Discussion, { foreignKey: 'discussion_id' })

  DiscussionMessage.belongsTo(Discussion, { foreignKey: 'discussion_id' })
  DiscussionMessage.belongsTo(DiscussionParticipant, { foreignKey: 'participant_id' })

  DiscussionTemplate.hasMany(DiscussionTemplateParticipant, { foreignKey: 'template_id', as: 'participants' })
}
