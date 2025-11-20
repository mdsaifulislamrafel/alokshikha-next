// components/BooksTable.tsx
"use client";

import {
  useGetBooksQuery,
  useDeleteBookMutation,
} from "@/redux/features/book/bookApi";
import { Button } from "@/components/ui/button";
import BookFormModal from "./_components/BookFormModal";

export default function BooksTable() {
  const { data: booksRes, isLoading, isError } = useGetBooksQuery();
  const books = booksRes?.data || [];
  const [deleteBook] = useDeleteBookMutation();

  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Error loading books</p>;

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-bold">Products</h2>
        <BookFormModal mode="create" />
      </div>

      {/* responsive wrapper added */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border text-center text-sm md:text-base min-w-[700px]">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">Image</th>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Description</th>
              <th className="p-2 border">Price</th>
              <th className="p-2 border">Category</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {books?.map((book: any) => (
              <tr key={book.id}>
                <td className="p-2 border">
                  <img
                    src={book.image}
                    alt={book.name}
                    className="w-16 h-16 object-cover mx-auto"
                  />
                </td>
                <td className="p-2 border">{book.name}</td>
                <td className="p-2 border break-words max-w-[200px]">
                  {book.description}
                </td>
                <td className="p-2 border">{book.price}</td>
                <td className="p-2 border">
                  {book.category?.name || book.category}
                </td>
                <td className="p-2 border flex gap-2 justify-center">
                  <BookFormModal
                    mode="update"
                    defaultValues={{
                      id: book.id,
                      name: book.name,
                      description: book.description,
                      price: String(book.price),
                      category: book.category?._id || book.category,
                    }}
                  />
                  <Button
                    variant="destructive"
                    onClick={() => deleteBook(book.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* wrapper end */}
    </div>
  );
}