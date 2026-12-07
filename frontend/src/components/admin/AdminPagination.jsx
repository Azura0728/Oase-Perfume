import Pagination, { PAGE_SIZE } from "../Pagination.jsx";

export const ADMIN_PAGE_SIZE = PAGE_SIZE;

function AdminPagination(props) {
  return <Pagination {...props} pageSize={ADMIN_PAGE_SIZE} />;
}

export default AdminPagination;
