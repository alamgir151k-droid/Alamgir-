import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Loader2, Ban, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsers() {
  const usersQuery = trpc.user.getAllUsers.useQuery({ limit: 50, offset: 0 });
  const banMutation = trpc.user.banUser.useMutation();
  const deleteMutation = trpc.user.deleteUser.useMutation();

  const handleBan = async (userId: number, isBanned: boolean) => {
    try {
      await banMutation.mutateAsync({ userId, isBanned });
      toast.success(isBanned ? "User banned!" : "User unbanned!");
      usersQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to update user");
    }
  };

  const handleDelete = async (userId: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteMutation.mutateAsync({ userId });
      toast.success("User deleted!");
      usersQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete user");
    }
  };

  if (usersQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const users = usersQuery.data || [];

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>User Management</CardTitle>
      </CardHeader>
      <CardContent>
        {users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Balance
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-200 hover:bg-slate-50"
                  >
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900">
                        {user.name || "N/A"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {user.email || "N/A"}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      ₹{parseFloat(user.accountBalance || "0").toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${
                          user.isBanned
                            ? "bg-red-100 text-red-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {user.isBanned ? "Banned" : "Active"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          onClick={() => handleBan(user.id, !user.isBanned)}
                          disabled={banMutation.isPending}
                        >
                          <Ban className="w-3 h-3" />
                          {user.isBanned ? "Unban" : "Ban"}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="gap-1"
                          onClick={() => handleDelete(user.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-600">No users found</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
