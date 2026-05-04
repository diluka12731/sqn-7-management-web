"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  addPersonnel,
  getAllPersonnel,
  deletePersonnel,
  subscribeToPersonnel,
  type Personnel,
  type PersonnelData,
} from "@/lib/firebase-personnel";
import { UserPlus, Trash2, Search } from "lucide-react";
import Swal from "sweetalert2";

export default function UserManagement() {
  const [personnelData, setPersonnelData] = useState<PersonnelData>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Form state for adding new user
  const [formData, setFormData] = useState({
    svcNo: "",
    rank: "",
    name: "",
    category: "",
    field: "",
    photoUrl: "",
    comLevel: "",
  });

  // Photo preview state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Load personnel data on mount
  useEffect(() => {
    loadPersonnel();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToPersonnel((data) => {
      setPersonnelData(data);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const loadPersonnel = async () => {
    setIsLoading(true);
    const data = await getAllPersonnel();
    setPersonnelData(data);
    setIsLoading(false);
  };

  // Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle photo file selection
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        Swal.fire({
          icon: "error",
          title: "Invalid File",
          text: "Please select a valid image file",
          confirmButtonColor: "#2563eb",
        });
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: "error",
          title: "File Too Large",
          text: "Please select an image smaller than 5MB",
          confirmButtonColor: "#2563eb",
        });
        return;
      }

      setPhotoFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle add user
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.svcNo || !formData.rank || !formData.name || !formData.category) {
      Swal.fire({
        icon: "error",
        title: "Missing Information",
        text: "Please fill in Service Number, Rank, Name, and Category",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    Swal.fire({
      title: "Adding user...",
      text: "Please wait",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    let photoUrl = formData.photoUrl.trim();

    // Convert photo to base64 if file selected
    if (photoFile) {
      try {
        const reader = new FileReader();
        
        photoUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const base64 = reader.result as string;
            resolve(base64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(photoFile);
        });
      } catch (error) {
        console.error("Photo conversion error:", error);
        // Continue without photo if conversion fails
        Swal.fire({
          icon: "warning",
          title: "Photo Processing Failed",
          text: "User will be added without photo.",
          confirmButtonColor: "#2563eb",
        });
      }
    }

    const personnel: Personnel = {
      svcNo: formData.svcNo.trim(),
      rank: formData.rank.trim(),
      name: formData.name.trim(),
      field: formData.field.trim() || formData.category.trim(),
      photoUrl: photoUrl || undefined,
      comLevel: formData.comLevel.trim() || undefined,
    };

    const result = await addPersonnel(formData.category.trim(), personnel);

    if (result === true) {
      Swal.fire({
        icon: "success",
        title: "User Added!",
        text: `${personnel.rank} ${personnel.name} has been added successfully`,
        confirmButtonColor: "#2563eb",
      });

      // Reset form
      setFormData({
        svcNo: "",
        rank: "",
        name: "",
        category: "",
        field: "",
        photoUrl: "",
        comLevel: "",
      });
      
      // Reset photo preview and file
      setPhotoFile(null);
      setPhotoPreview(null);

      // Reload data
      await loadPersonnel();
    } else {
      // result is either false or an error message string
      const errorText = typeof result === 'string' ? result : "Failed to add user. Service number may already exist or there may be a permission issue.";
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: errorText,
        confirmButtonColor: "#2563eb",
      });
    }
  };

  // Handle delete user
  const handleDeleteUser = async (category: string, svcNo: string, name: string) => {
    const result = await Swal.fire({
      title: "Delete User?",
      text: `Are you sure you want to delete ${name}? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      Swal.fire({
        title: "Deleting user...",
        text: "Please wait",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const success = await deletePersonnel(category, svcNo);

      if (success) {
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: `${name} has been removed`,
          confirmButtonColor: "#2563eb",
        });
        await loadPersonnel();
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: "Failed to delete user",
          confirmButtonColor: "#2563eb",
        });
      }
    }
  };

  // Get flattened and filtered personnel list
  const getFilteredPersonnel = () => {
    const personnelList: Array<{
      category: string;
      svcNo: string;
      rank: string;
      name: string;
      field?: string;
      photoUrl?: string;
      comLevel?: string;
    }> = [];

    Object.entries(personnelData).forEach(([category, people]) => {
      if (Array.isArray(people)) {
        people.forEach((person) => {
          if (person && person.svcNo) {
            personnelList.push({
              category,
              ...person,
            });
          }
        });
      } else if (typeof people === "object") {
        Object.values(
          people as Record<
            string,
            { svcNo: string; rank: string; name: string; field?: string; photoUrl?: string; comLevel?: string }
          >
        ).forEach((person) => {
          if (person && person.svcNo) {
            personnelList.push({
              category,
              ...person,
            });
          }
        });
      }
    });

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return personnelList.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.svcNo.toLowerCase().includes(query) ||
          p.rank.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      );
    }

    return personnelList;
  };

  const filteredPersonnel = getFilteredPersonnel();

  // Predefined categories
  const categories = [
 "Aero Engine",
 "Air frame",
 "Air radio",
 "Aero E&I",
 "Safety and Equipment",
 "Gen mech",
"Admin assistant" ,
    "OMT",
"Arm mech",
"Air gunner", 
"Officers",
"Others"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            User Management
          </h1>
          <p className="text-gray-600 text-lg">
            Add and manage personnel in the system
          </p>
        </div>

        {/* Add User Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <UserPlus className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-800">Add New User</h2>
          </div>

          <form onSubmit={handleAddUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Service Number */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Service Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="svcNo"
                  value={formData.svcNo}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border  text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="e.g., 12345"
                  required
                />
              </div>

              {/* Rank */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Rank <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="rank"
                  value={formData.rank}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="e.g., SGT, CPL"
                  required
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Full Name"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                  aria-label="Select category"
                >
                  <option value="" className="text-black">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="text-black">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Field */}
            

              {/* Combat Level */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Competency Level
                </label>
                <input
                  type="text"
                  name="comLevel"
                  value={formData.comLevel}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="e.g., 02ND LINE, N/A"
                />
              </div>

              {/* Photo URL */}
              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Photo
                </label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      title="Upload a photo (max 5MB)"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Supported formats: JPG, PNG, GIF (Max 5MB)
                    </p>
                  </div>
                  {photoPreview && (
                    <div className="flex flex-col items-center gap-2">
                      <Image
                        src={photoPreview}
                        alt="Preview"
                        width={80}
                        height={80}
                        className="rounded-lg object-cover border border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoFile(null);
                          setPhotoPreview(null);
                        }}
                        className="text-xs text-red-600 hover:text-red-800 font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <UserPlus className="w-5 h-5" />
                Add User
              </button>
            </div>
          </form>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Search by name, service number, rank, or category..."
                />
              </div>
              <div className="text-sm text-gray-600 font-semibold bg-blue-50 px-4 py-3 rounded-lg">
                Total: {filteredPersonnel.length} users
              </div>
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading users...</p>
            </div>
          ) : filteredPersonnel.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {searchQuery ? "No users found matching your search" : "No users added yet"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b-2 border-blue-200">
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      #
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Photo
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Service No
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Field
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Combat Level
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredPersonnel.map((person, index) => (
                    <tr
                      key={`${person.category}-${person.svcNo}`}
                      className="hover:bg-blue-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center">
                          {person.photoUrl ? (
                            <Image
                              src={person.photoUrl}
                              alt={person.name}
                              width={40}
                              height={40}
                              className="rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                              {person.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {person.svcNo}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {person.rank}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {person.name}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                          {person.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {person.field || "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {person.comLevel || "-"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() =>
                            handleDeleteUser(
                              person.category,
                              person.svcNo,
                              person.name
                            )
                          }
                          className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-2 rounded-lg transition-all duration-150"
                          title="Delete user"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
