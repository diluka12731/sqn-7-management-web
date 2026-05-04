"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  addNewToolToCategory,
  addNewToolCategory,
  deleteTool,
  deleteToolCategory,
  subscribeToToolCategories,
  type ToolItem,
  type ToolCategory,
} from "@/lib/firebase-tools";
import { Package, Trash2, Search, Plus } from "lucide-react";
import Swal from "sweetalert2";

export default function ToolManagement() {
  const [toolCategories, setToolCategories] = useState<ToolCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Form state for adding new tool
  const [formData, setFormData] = useState({
    description: "",
    size: "",
    qty: "",
    category: "",
    photoUrl: "",
  });

  // Form state for adding new category
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  // Photo preview state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Load tool categories on mount
  useEffect(() => {
    loadToolCategories();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToToolCategories((data) => {
      setToolCategories(data);
      setIsLoading(false);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const loadToolCategories = async () => {
    setIsLoading(true);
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

  // Handle add new category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newCategoryName.trim()) {
      Swal.fire({
        icon: "error",
        title: "Missing Information",
        text: "Please enter a category name",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    Swal.fire({
      title: "Adding category...",
      text: "Please wait",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    const success = await addNewToolCategory(newCategoryName.trim());

    if (success.success) {
      Swal.fire({
        icon: "success",
        title: "Category Added!",
        text: `${newCategoryName} has been added successfully`,
        confirmButtonColor: "#2563eb",
      });

      setNewCategoryName("");
      setShowCategoryForm(false);
    } else {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: success.message || "Failed to add category",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  // Handle add tool
  const handleAddTool = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (
      !formData.description ||
      !formData.size ||
      !formData.qty ||
      !selectedCategory
    ) {
      Swal.fire({
        icon: "error",
        title: "Missing Information",
        text: "Please fill in Description, Size, Quantity, and select a Category",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    const qtyNum = parseInt(formData.qty);
    if (isNaN(qtyNum) || qtyNum <= 0) {
      Swal.fire({
        icon: "error",
        title: "Invalid Quantity",
        text: "Quantity must be a positive number",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    Swal.fire({
      title: "Adding tool...",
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
          text: "Tool will be added without photo.",
          confirmButtonColor: "#2563eb",
        });
      }
    }



    const tool: Omit<ToolItem, "id"> = {
      description: formData.description.trim(),
      size: formData.size.trim(),
      qty: qtyNum,
      photoUrl: photoUrl || undefined,
    };

    const result = await addNewToolToCategory(selectedCategory, tool);

    if (result.success) {
      Swal.fire({
        icon: "success",
        title: "Tool Added!",
        text: `${tool.description} has been added successfully`,
        confirmButtonColor: "#2563eb",
      });

      // Reset form
      setFormData({
        description: "",
        size: "",
        qty: "",
        category: "",
        photoUrl: "",
      });

      // Reset photo preview and file
      setPhotoFile(null);
      setPhotoPreview(null);
    } else {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: result.message || "Failed to add tool",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  // Handle delete tool
  const handleDeleteTool = async (
    categoryName: string,
    toolId: string,
    description: string
  ) => {
    const result = await Swal.fire({
      title: "Delete Tool?",
      text: `Are you sure you want to delete "${description}"? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      Swal.fire({
        title: "Deleting tool...",
        text: "Please wait",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const deleteResult = await deleteTool(categoryName, toolId);

      if (deleteResult.success) {
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: `"${description}" has been removed`,
          confirmButtonColor: "#2563eb",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: deleteResult.message || "Failed to delete tool",
          confirmButtonColor: "#2563eb",
        });
      }
    }
  };

  // Handle delete category
  const handleDeleteCategory = async (categoryName: string) => {
    const category = toolCategories.find((c) => c.category === categoryName);
    const toolCount = category?.tools ? Object.keys(category.tools).length : 0;

    const result = await Swal.fire({
      title: "Delete Category?",
      text: `Are you sure you want to delete "${categoryName}" and all ${toolCount} tools in it? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      Swal.fire({
        title: "Deleting category...",
        text: "Please wait",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const deleteResult = await deleteToolCategory(categoryName);

      if (deleteResult.success) {
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: `"${categoryName}" and all its tools have been removed`,
          confirmButtonColor: "#2563eb",
        });
        setSelectedCategory("");
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: deleteResult.message || "Failed to delete category",
          confirmButtonColor: "#2563eb",
        });
      }
    }
  };

  // Get flattened and filtered tools list
  const getFilteredTools = () => {
    const toolsList: Array<{
      category: string;
      id: string;
      description: string;
      size: string;
      qty: number;
      photoUrl?: string;
      checkedOut?: boolean;
    }> = [];

    if (selectedCategory) {
      const category = toolCategories.find((c) => c.category === selectedCategory);
      if (category && category.tools) {
        Object.entries(category.tools).forEach(([, tool]) => {
          if (tool) {
           
            toolsList.push({
              category: selectedCategory,
              ...tool,
            });
          }
        });
      }
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return toolsList.filter(
        (t) =>
          t.description.toLowerCase().includes(query) ||
          t.size.toLowerCase().includes(query)
      );
    }

    return toolsList;
  };

  const filteredTools = getFilteredTools();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Tool Management
          </h1>
          <p className="text-gray-600 text-lg">
            Add and manage tools in the inventory
          </p>
        </div>

        {/* Categories Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Package className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-800">Categories</h2>
            </div>
            <button
              onClick={() => setShowCategoryForm(!showCategoryForm)}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              New Category
            </button>
          </div>

          {/* Add Category Form */}
          {showCategoryForm && (
            <form onSubmit={handleAddCategory} className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Enter category name (e.g., Hand Tools, Power Tools)"
                  className="flex-1 px-4 py-2 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-all font-semibold"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryForm(false);
                    setNewCategoryName("");
                  }}
                  className="bg-gray-400 text-white px-6 py-2 rounded-lg hover:bg-gray-500 transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Categories List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              <div className="col-span-full text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading categories...</p>
              </div>
            ) : toolCategories.length === 0 ? (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-500">No categories yet. Create one to get started!</p>
              </div>
            ) : (
              toolCategories.map((category) => (
                <div
                  key={category.category}
                  onClick={() => setSelectedCategory(category.category)}
                  className={`p-4 rounded-lg cursor-pointer transition-all duration-200 border-2 ${
                    selectedCategory === category.category
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-800">
                        {category.category}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {category.tools ? Object.keys(category.tools).length : 0} tools
                      </p>
                    </div>
                    {selectedCategory === category.category && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCategory(category.category);
                        }}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Delete category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Add Tool Form */}
        {selectedCategory && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Plus className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-800">
                Add Tool to {selectedCategory}
              </h2>
            </div>

            <form onSubmit={handleAddTool} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tool Description <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="e.g., Phillips Head Screwdriver"
                    required
                  />
                </div>

                {/* Size */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Size <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="size"
                    value={formData.size}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="e.g., Medium, Large, #2"
                    required
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="qty"
                    value={formData.qty}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border text-black placeholder:text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="e.g., 5"
                    required
                    min="1"
                  />
                </div>

                {/* Photo URL */}
                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tool Photo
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
              <div className="flex justify-end pt-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("");
                    setFormData({
                      description: "",
                      size: "",
                      qty: "",
                      category: "",
                      photoUrl: "",
                    });
                    setPhotoFile(null);
                    setPhotoPreview(null);
                  }}
                  className="px-8 py-3 rounded-lg hover:bg-gray-100 transition-all duration-200 font-semibold border border-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Plus className="w-5 h-5" />
                  Add Tool
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tools Table */}
        {selectedCategory && (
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
                    placeholder="Search by tool name or size..."
                  />
                </div>
                <div className="text-sm text-gray-600 font-semibold bg-blue-50 px-4 py-3 rounded-lg">
                  Total: {filteredTools.length} tools
                </div>
              </div>
            </div>

            {/* Table */}
            {filteredTools.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  {searchQuery
                    ? "No tools found matching your search"
                    : "No tools added yet"}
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
                        Description
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                        Size
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredTools.map((tool, index) => (
                      <tr
                        key={tool.id}
                        className="hover:bg-blue-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {tool.photoUrl ? (
                            <Image
                              src={tool.photoUrl}
                              alt={tool.description}
                              width={48}
                              height={48}
                              className="rounded-lg object-cover"
                              onError={(e) => {
                                console.error("❌ Failed to load image:", tool.photoUrl);
                                e.currentTarget.src = "";
                                e.currentTarget.style.display = "none";
                              }}
                              onLoad={() => {
                               
                              }}
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {tool.description}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {tool.size}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                            {tool.qty}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() =>
                              handleDeleteTool(
                                tool.category,
                                tool.id,
                                tool.description
                              )
                            }
                            className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-2 rounded-lg transition-all duration-150"
                            title="Delete tool"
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
        )}
      </div>
    </div>
  );
}
