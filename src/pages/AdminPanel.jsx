import ActionMenu from '../components/ActionMenu';
import { deleteThread, deleteComment, deleteCategory } from '../api/delete';

// В списке тредов на модерации:
{threads.map(thread => (
  <div key={thread.id} className="...">
    <h3>{thread.title}</h3>
    <ActionMenu 
      onDelete={() => deleteThread(thread.id, token)}
      authorId={thread.user_id}
      itemType="thread"
    />
  </div>
))}